package id.belajar.celenganku;
import android.app.DownloadManager;
import android.content.Context;
import android.content.Intent;
import android.database.Cursor;
import android.net.Uri;
import com.getcapacitor.*;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.File;

/* Unduh APK pembaruan lewat DownloadManager Android, lalu buka pemasang bawaan. */
@CapacitorPlugin(name = "Unduh")
public class UnduhPlugin extends Plugin {
  private DownloadManager dm() { return (DownloadManager) getContext().getSystemService(Context.DOWNLOAD_SERVICE); }
  private File apk() { return new File(getContext().getExternalFilesDir("apk"), "celenganku.apk"); }

  @PluginMethod public void unduhApk(PluginCall call) {
    apk().delete();
    long id = dm().enqueue(new DownloadManager.Request(Uri.parse(call.getString("url")))
      .setTitle("Pembaruan Celenganku")
      .setAllowedOverMetered(true).setAllowedOverRoaming(true)
      .setDestinationInExternalFilesDir(getContext(), "apk", "celenganku.apk"));
    call.resolve(new JSObject().put("id", id));
  }
  @PluginMethod public void statusApk(PluginCall call) {
    try (Cursor c = dm().query(new DownloadManager.Query().setFilterById(call.getData().optLong("id")))) {
      if (!c.moveToFirst()) { call.resolve(new JSObject().put("gagal", true)); return; }
      int st = c.getInt(c.getColumnIndexOrThrow(DownloadManager.COLUMN_STATUS));
      long ada = c.getLong(c.getColumnIndexOrThrow(DownloadManager.COLUMN_BYTES_DOWNLOADED_SO_FAR));
      long total = c.getLong(c.getColumnIndexOrThrow(DownloadManager.COLUMN_TOTAL_SIZE_BYTES));
      call.resolve(new JSObject().put("selesai", st == DownloadManager.STATUS_SUCCESSFUL)
        .put("gagal", st == DownloadManager.STATUS_FAILED).put("persen", total > 0 ? ada * 100 / total : 0));
    }
  }
  @PluginMethod public void pasang(PluginCall call) {
    Context x = getContext();
    boolean izin = android.os.Build.VERSION.SDK_INT < 26 || x.getPackageManager().canRequestPackageInstalls();
    Intent i = izin
      ? new Intent(Intent.ACTION_VIEW).setDataAndType(
          androidx.core.content.FileProvider.getUriForFile(x, x.getPackageName() + ".fileprovider", apk()), "application/vnd.android.package-archive")
        .addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
      : new Intent(android.provider.Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES, Uri.parse("package:" + x.getPackageName()));
    x.startActivity(i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK));
    call.resolve(new JSObject().put("izin", izin));
  }
}

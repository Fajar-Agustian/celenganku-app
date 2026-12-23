package id.belajar.celenganku;
import android.os.Bundle;
import com.getcapacitor.BridgeActivity;
public class MainActivity extends BridgeActivity {
  @Override public void onCreate(Bundle b) { registerPlugin(UnduhPlugin.class); super.onCreate(b); }
}

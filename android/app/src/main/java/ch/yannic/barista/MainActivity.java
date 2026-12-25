package ch.yannic.barista;

import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.view.ViewGroup.MarginLayoutParams;

import androidx.core.graphics.Insets;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowInsetsCompat;

import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(ThemePlugin.class);
        super.onCreate(savedInstanceState);
        ThemePlugin.apply(this);
        // Ab Android 15 gilt Edge-to-Edge zwingend, dann schiebt die Tastatur den Inhalt nicht mehr hoch und
        // verdeckt das Eingabefeld. Capacitor beachtet die Tastatur bei den Rändern nicht, darum hier nachgerüstet.
        if (Build.VERSION.SDK_INT >= 35) {
            View webView = getBridge().getWebView();
            ViewCompat.setOnApplyWindowInsetsListener(webView, (v, windowInsets) -> {
                Insets insets = windowInsets.getInsets(
                    WindowInsetsCompat.Type.systemBars() | WindowInsetsCompat.Type.displayCutout() | WindowInsetsCompat.Type.ime());
                MarginLayoutParams mlp = (MarginLayoutParams) v.getLayoutParams();
                mlp.leftMargin = insets.left;
                mlp.topMargin = insets.top;
                mlp.rightMargin = insets.right;
                mlp.bottomMargin = insets.bottom;
                v.setLayoutParams(mlp);
                return WindowInsetsCompat.CONSUMED;
            });
            ViewCompat.requestApplyInsets(webView);
        }
    }
}

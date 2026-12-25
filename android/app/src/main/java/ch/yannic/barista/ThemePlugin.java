package ch.yannic.barista;

import android.app.Activity;
import android.content.Context;
import android.content.SharedPreferences;
import android.content.res.Configuration;
import android.graphics.drawable.ColorDrawable;
import android.view.Window;

import androidx.core.content.ContextCompat;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsControllerCompat;

import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/**
 * Hell oder dunkel, wie in der App gewählt (src/platform/theme.js). Die Farbe hinter Statusleiste und
 * Navigationsleiste ist der Fenster-Hintergrund. Android nimmt dafür sonst immer die Einstellung des Handys.
 * Die Wahl wird hier gemerkt, damit sie beim Start schon gilt, bevor die Oberfläche geladen ist.
 */
@CapacitorPlugin(name = "Theme")
public class ThemePlugin extends Plugin {
    private static final String STORE = "barista_theme";
    private static final String KEY = "mode";

    // mode: "system", "light" oder "dark"
    @PluginMethod
    public void set(PluginCall call) {
        String mode = call.getString("mode", "system");
        store(getContext()).edit().putString(KEY, mode).apply();
        getActivity().runOnUiThread(() -> {
            apply(getActivity());
            call.resolve();
        });
    }

    static void apply(Activity activity) {
        boolean dark = isDark(activity);
        int color = ContextCompat.getColor(activity, dark ? R.color.barista_dark : R.color.barista_light);
        Window window = activity.getWindow();
        window.setBackgroundDrawable(new ColorDrawable(color));
        window.setStatusBarColor(color); // ab Android 15 ohne Wirkung, dort zählt der Fenster-Hintergrund
        window.setNavigationBarColor(color);
        WindowInsetsControllerCompat bars = WindowCompat.getInsetsController(window, window.getDecorView());
        bars.setAppearanceLightStatusBars(!dark);
        bars.setAppearanceLightNavigationBars(!dark);
    }

    private static boolean isDark(Context context) {
        String mode = store(context).getString(KEY, "system");
        if ("dark".equals(mode)) return true;
        if ("light".equals(mode)) return false;
        int night = context.getResources().getConfiguration().uiMode & Configuration.UI_MODE_NIGHT_MASK;
        return night == Configuration.UI_MODE_NIGHT_YES;
    }

    private static SharedPreferences store(Context context) {
        return context.getSharedPreferences(STORE, Context.MODE_PRIVATE);
    }
}

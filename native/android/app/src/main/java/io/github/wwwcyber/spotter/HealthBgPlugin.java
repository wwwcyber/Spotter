package io.github.wwwcyber.spotter;

import android.content.Intent;
import android.content.pm.PackageManager;
import androidx.activity.result.ActivityResult;
import androidx.activity.result.contract.ActivityResultContract;
import androidx.core.content.ContextCompat;
import androidx.health.connect.client.PermissionController;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.ActivityCallback;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.util.Collections;
import java.util.Set;

/**
 * Background reads from Health Connect (READ_HEALTH_DATA_IN_BACKGROUND). The health plugin can't ask for this one,
 * so the Health page asks here, through Health Connect's own permission screen.
 * status() and request() both answer {granted}.
 */
@CapacitorPlugin(name = "HealthBg")
public class HealthBgPlugin extends Plugin {
    static final String BG = "android.permission.health.READ_HEALTH_DATA_IN_BACKGROUND";

    private boolean granted() {
        return ContextCompat.checkSelfPermission(getContext(), BG) == PackageManager.PERMISSION_GRANTED;
    }

    private ActivityResultContract<Set<String>, Set<String>> contract() {
        return PermissionController.createRequestPermissionResultContract();
    }

    @PluginMethod
    public void status(PluginCall call) {
        JSObject out = new JSObject();
        out.put("granted", granted());
        call.resolve(out);
    }

    @PluginMethod
    public void request(PluginCall call) {
        if (granted()) {
            status(call);
            return;
        }
        try {
            Intent i = contract().createIntent(getContext(), Collections.singleton(BG));
            startActivityForResult(call, i, "asked");
        } catch (Exception e) {
            call.reject("Could not open Health Connect: " + e.getMessage());
        }
    }

    @ActivityCallback
    private void asked(PluginCall call, ActivityResult result) {
        if (call == null) return;
        boolean g = granted();
        try {
            Set<String> got = contract().parseResult(result.getResultCode(), result.getData());
            if (got != null && got.contains(BG)) g = true;
        } catch (Exception e) {
            // keep what checkSelfPermission said
        }
        JSObject out = new JSObject();
        out.put("granted", g);
        call.resolve(out);
    }
}

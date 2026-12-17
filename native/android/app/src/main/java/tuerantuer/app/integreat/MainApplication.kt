package tuerantuer.app.integreat

import android.app.Application
import com.facebook.react.PackageList
import com.facebook.react.ReactApplication
import com.facebook.react.ReactHost
import com.facebook.react.ReactNativeApplicationEntryPoint.loadReactNative
import com.facebook.react.defaults.DefaultReactHost.getDefaultReactHost
import io.sentry.react.RNSentrySDK
import java.util.UUID

class MainApplication : Application(), ReactApplication {

    override val reactHost: ReactHost by lazy {
        getDefaultReactHost(
            context = applicationContext,
            packageList =
                PackageList(this).packages.apply {
                    // Packages that cannot be autolinked yet can be added manually here
                    add(IntegreatPackage())
                },
        )
    }

  override fun onCreate() {
    super.onCreate()
    if (getString(R.string.BUILD_CONFIG_FEATURE_FLAGS_SENTRY) == "true") {
      // Started natively, since the JS beforeSend doesn't run for native crashes
      RNSentrySDK.init(this) { options ->
        options.dsn = "https://3dfd3051678042b2b04cb5a6c2d869a4@sentry.tuerantuer.org/2"
        options.isEnableAutoSessionTracking = false
        options.setBeforeSend { event, _ ->
          event.contexts.device?.id = UUID.randomUUID().toString()
          event
        }
      }
    }
    loadReactNative(this)
  }
}
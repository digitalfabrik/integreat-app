import React
import ReactAppDependencyProvider
import Firebase
import React_RCTAppDelegate
import RNSentry
import Sentry
import UIKit

@main
class AppDelegate: UIResponder, UIApplicationDelegate {
  var window: UIWindow?

  var reactNativeDelegate: ReactNativeDelegate?
  var reactNativeFactory: RCTReactNativeFactory?

  func application(
    _ application: UIApplication,
    didFinishLaunchingWithOptions launchOptions: [UIApplication.LaunchOptionsKey: Any]? = nil
  ) -> Bool {
    if Bundle.main.object(forInfoDictionaryKey: "BUILD_CONFIG_FEATURE_FLAGS_SENTRY") as? String == "true" {
      // Started natively, since the JS beforeSend doesn't run for native crashes
      RNSentrySDK.start { options in
        options.dsn = "https://3dfd3051678042b2b04cb5a6c2d869a4@sentry.tuerantuer.org/2"
        options.enableAutoSessionTracking = false
        options.beforeSend = { event in
          event.context?["app"]?["device_app_hash"] = UUID().uuidString
          return event
        }
      }
    }

    let delegate = ReactNativeDelegate()
    let factory = RCTReactNativeFactory(delegate: delegate)
    delegate.dependencyProvider = RCTAppDependencyProvider()

    reactNativeDelegate = delegate
    reactNativeFactory = factory

    // https://github.com/invertase/react-native-firebase/issues/8461#issuecomment-2832480840
    FirebaseApp.configure()

    return true
  }

  func application(
    _ application: UIApplication,
    configurationForConnecting connectingSceneSession: UISceneSession,
    options: UIScene.ConnectionOptions
  ) -> UISceneConfiguration {
    UISceneConfiguration(name: "Default Configuration", sessionRole: connectingSceneSession.role)
  }
}

class ReactNativeDelegate: RCTDefaultReactNativeFactoryDelegate {
  override func sourceURL(for bridge: RCTBridge) -> URL? {
    self.bundleURL()
  }

  override func bundleURL() -> URL? {
    #if DEBUG
      RCTBundleURLProvider.sharedSettings().jsBundleURL(forBundleRoot: "index")
    #else
      Bundle.main.url(forResource: "main", withExtension: "jsbundle")
    #endif
  }
}

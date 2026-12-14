import UIKit
import WebKit

@main
final class AppDelegate: UIResponder, UIApplicationDelegate {
    func application(_ application: UIApplication,
                     configurationForConnecting session: UISceneSession,
                     options: UIScene.ConnectionOptions) -> UISceneConfiguration {
        let configuration = UISceneConfiguration(name: "Player", sessionRole: session.role)
        configuration.delegateClass = SceneDelegate.self
        return configuration
    }
}

final class SceneDelegate: UIResponder, UIWindowSceneDelegate {
    var window: UIWindow?

    func scene(_ scene: UIScene, willConnectTo session: UISceneSession,
               options: UIScene.ConnectionOptions) {
        guard let windowScene = scene as? UIWindowScene else { return }
        let window = UIWindow(windowScene: windowScene)
        window.rootViewController = PlayerController()
        self.window = window
        window.makeKeyAndVisible()
    }
}

final class PlayerController: UIViewController, WKNavigationDelegate {
    private let page = Bundle.main.url(forResource: "prototype", withExtension: "html")!
    private let night = UIColor(red: 14/255, green: 23/255, blue: 39/255, alpha: 1)
    override var preferredStatusBarStyle: UIStatusBarStyle { .lightContent }

    override func viewDidLoad() {
        super.viewDidLoad()
        view.backgroundColor = night
        let config = WKWebViewConfiguration()
        config.dataDetectorTypes = []
        config.preferences.javaScriptCanOpenWindowsAutomatically = false
        let player = WKWebView(frame: .zero, configuration: config)
        player.navigationDelegate = self
        player.isOpaque = false
        player.backgroundColor = night
        player.underPageBackgroundColor = night
        player.scrollView.backgroundColor = night
        player.scrollView.bounces = false
        player.scrollView.contentInsetAdjustmentBehavior = .never
        player.allowsLinkPreview = false
        player.allowsBackForwardNavigationGestures = true
        player.translatesAutoresizingMaskIntoConstraints = false
        view.addSubview(player)
        // The page already accounts for the status bar and home indicator via env().
        NSLayoutConstraint.activate([
            player.topAnchor.constraint(equalTo: view.topAnchor),
            player.bottomAnchor.constraint(equalTo: view.bottomAnchor),
            player.leadingAnchor.constraint(equalTo: view.safeAreaLayoutGuide.leadingAnchor),
            player.trailingAnchor.constraint(equalTo: view.safeAreaLayoutGuide.trailingAnchor)
        ])
        player.loadFileURL(page, allowingReadAccessTo: page)
    }

    func webView(_ webView: WKWebView, decidePolicyFor action: WKNavigationAction,
                 decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
        guard let url = action.request.url,
              action.targetFrame?.isMainFrame == true, !action.shouldPerformDownload else {
            decisionHandler(.cancel)
            return
        }
        if url.isFileURL && url.standardizedFileURL.path == page.standardizedFileURL.path {
            decisionHandler(.allow)
            return
        }
        decisionHandler(.cancel)
        guard action.sourceFrame.isMainFrame, action.navigationType == .linkActivated,
              action.request.httpMethod == "GET",
              let scheme = url.scheme?.lowercased(), scheme == "http" || scheme == "https",
              let host = url.host, !host.isEmpty, url.user == nil, url.password == nil else { return }
        UIApplication.shared.open(url)
    }

    func webViewWebContentProcessDidTerminate(_ webView: WKWebView) {
        webView.loadFileURL(page, allowingReadAccessTo: page)
    }
}

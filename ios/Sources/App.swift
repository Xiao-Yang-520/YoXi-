import UIKit
import WebKit

@main
final class AppDelegate: UIResponder, UIApplicationDelegate {
    var window: UIWindow?

    func application(_ application: UIApplication,
                     didFinishLaunchingWithOptions launchOptions: [UIApplication.LaunchOptionsKey: Any]?) -> Bool {
        let window = UIWindow(frame: UIScreen.main.bounds)
        window.backgroundColor = UIColor(red: 0.039, green: 0.043, blue: 0.055, alpha: 1)
        window.rootViewController = WebViewController()
        window.makeKeyAndVisible()
        self.window = window
        return true
    }
}

/// 原生启动页：和网页层的启动页同一套尺寸与位置，交接时不跳
final class SplashView: UIView {

    private let art = UIImageView()
    private let stack = UIStackView()
    private let iconView = UIImageView()
    private let nameLabel = UILabel()
    private let barTrack = UIView()
    private let barFill = UIView()

    override init(frame: CGRect) {
        super.init(frame: frame)
        backgroundColor = UIColor(red: 0.039, green: 0.043, blue: 0.055, alpha: 1)
        isUserInteractionEnabled = false

        art.image = SplashView.bundleImage("LaunchArt")
        art.contentMode = .scaleAspectFill
        art.clipsToBounds = true
        art.backgroundColor = backgroundColor

        iconView.image = SplashView.bundleImage("splash-icon")
        iconView.contentMode = .scaleAspectFit

        nameLabel.text = "苹果工具箱"
        nameLabel.font = .systemFont(ofSize: 20, weight: .semibold)
        nameLabel.textColor = UIColor(red: 0.96, green: 0.96, blue: 0.97, alpha: 1)

        let row = UIStackView(arrangedSubviews: [iconView, nameLabel])
        row.axis = .horizontal
        row.spacing = 12
        row.alignment = .center

        barTrack.backgroundColor = UIColor(white: 1, alpha: 0.10)
        barTrack.layer.cornerRadius = 1.25
        barTrack.clipsToBounds = true
        barFill.backgroundColor = UIColor(white: 0.96, alpha: 0.75)
        barTrack.addSubview(barFill)

        stack.axis = .vertical
        stack.alignment = .center
        stack.spacing = 14
        stack.addArrangedSubview(row)
        stack.addArrangedSubview(barTrack)
        stack.translatesAutoresizingMaskIntoConstraints = false
        art.translatesAutoresizingMaskIntoConstraints = false
        barFill.translatesAutoresizingMaskIntoConstraints = false

        addSubview(art)
        addSubview(stack)

        NSLayoutConstraint.activate([
            art.topAnchor.constraint(equalTo: topAnchor),
            art.bottomAnchor.constraint(equalTo: bottomAnchor),
            art.leadingAnchor.constraint(equalTo: leadingAnchor),
            art.trailingAnchor.constraint(equalTo: trailingAnchor),

            iconView.widthAnchor.constraint(equalToConstant: 44),
            iconView.heightAnchor.constraint(equalToConstant: 44),

            barTrack.widthAnchor.constraint(equalToConstant: 96),
            barTrack.heightAnchor.constraint(equalToConstant: 2.5),

            barFill.topAnchor.constraint(equalTo: barTrack.topAnchor),
            barFill.bottomAnchor.constraint(equalTo: barTrack.bottomAnchor),
            barFill.widthAnchor.constraint(equalTo: barTrack.widthAnchor, multiplier: 0.28),
            barFill.leadingAnchor.constraint(equalTo: barTrack.leadingAnchor),

            // 与网页启动页一致：品牌区中心在屏幕中心下方 118pt
            stack.centerXAnchor.constraint(equalTo: centerXAnchor),
            stack.centerYAnchor.constraint(equalTo: centerYAnchor, constant: 118)
        ])

        stack.alpha = 0
    }

    required init?(coder: NSCoder) { fatalError("init(coder:) has not been implemented") }

    func startAnimating() {
        UIView.animate(withDuration: 0.4, delay: 0.05, options: [.curveEaseOut]) {
            self.stack.alpha = 1
        }
        UIView.animate(withDuration: 1.2, delay: 0, options: [.repeat, .autoreverse, .curveEaseInOut]) {
            self.iconView.transform = CGAffineTransform(scaleX: 1.035, y: 1.035)
        }
        barFill.transform = CGAffineTransform(translationX: -30, y: 0)
        UIView.animate(withDuration: 1.5, delay: 0, options: [.repeat, .curveEaseInOut]) {
            self.barFill.transform = CGAffineTransform(translationX: 96, y: 0)
        }
    }

    static func bundleImage(_ name: String) -> UIImage? {
        if let img = UIImage(named: name) { return img }
        if let path = Bundle.main.path(forResource: name, ofType: "png") { return UIImage(contentsOfFile: path) }
        return nil
    }
}

final class WebViewController: UIViewController, WKNavigationDelegate, WKScriptMessageHandler {

    private var webView: WKWebView!
    private var splash: SplashView?
    private let home = URL(string: "https://xiao-yang-520.github.io/YoXi-/")!
    private let bg = UIColor(red: 0.039, green: 0.043, blue: 0.055, alpha: 1)

    override func viewDidLoad() {
        super.viewDidLoad()
        view.backgroundColor = bg

        let config = WKWebViewConfiguration()
        config.allowsInlineMediaPlayback = true
        config.mediaTypesRequiringUserActionForPlayback = []

        let uc = config.userContentController
        uc.addUserScript(WKUserScript(source: "window.__nativeSplash = true;",
                                      injectionTime: .atDocumentStart,
                                      forMainFrameOnly: true))
        uc.add(self, name: "splash")

        webView = WKWebView(frame: .zero, configuration: config)
        webView.translatesAutoresizingMaskIntoConstraints = false
        webView.navigationDelegate = self
        webView.isOpaque = false
        webView.backgroundColor = bg
        webView.scrollView.backgroundColor = bg
        webView.scrollView.contentInsetAdjustmentBehavior = .never
        webView.allowsBackForwardNavigationGestures = false

        view.addSubview(webView)
        NSLayoutConstraint.activate([
            webView.leadingAnchor.constraint(equalTo: view.leadingAnchor),
            webView.trailingAnchor.constraint(equalTo: view.trailingAnchor),
            webView.topAnchor.constraint(equalTo: view.topAnchor),
            webView.bottomAnchor.constraint(equalTo: view.bottomAnchor)
        ])

        // 启动页盖在网页上一层：点开就是启动图，不经过黑屏
        let sp = SplashView(frame: .zero)
        sp.translatesAutoresizingMaskIntoConstraints = false
        view.addSubview(sp)
        NSLayoutConstraint.activate([
            sp.leadingAnchor.constraint(equalTo: view.leadingAnchor),
            sp.trailingAnchor.constraint(equalTo: view.trailingAnchor),
            sp.topAnchor.constraint(equalTo: view.topAnchor),
            sp.bottomAnchor.constraint(equalTo: view.bottomAnchor)
        ])
        splash = sp
        sp.startAnimating()

        var request = URLRequest(url: home)
        request.cachePolicy = .reloadIgnoringLocalCacheData
        webView.load(request)

        // 极端情况下（脚本没执行）也要把启动页撤掉
        DispatchQueue.main.asyncAfter(deadline: .now() + 9.0) { [weak self] in
            self?.hideSplash()
        }
    }

    deinit {
        webView?.configuration.userContentController.removeScriptMessageHandler(forName: "splash")
    }

    private func hideSplash() {
        guard let sp = splash else { return }
        splash = nil
        UIView.animate(withDuration: 0.35, delay: 0, options: [.curveEaseOut]) {
            sp.alpha = 0
        } completion: { _ in
            sp.removeFromSuperview()
        }
    }

    override var preferredStatusBarStyle: UIStatusBarStyle { .lightContent }
    override var prefersHomeIndicatorAutoHidden: Bool { false }

    func userContentController(_ userContentController: WKUserContentController, didReceive message: WKScriptMessage) {
        if message.name == "splash" { hideSplash() }
    }

    func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) {
        // 网页自己会发 ready；这里再兜一层，避免启动页滞留
        DispatchQueue.main.asyncAfter(deadline: .now() + 2.0) { [weak self] in
            self?.hideSplash()
        }
    }

    func webView(_ webView: WKWebView,
                 decidePolicyFor navigationAction: WKNavigationAction,
                 decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
        guard let url = navigationAction.request.url else {
            decisionHandler(.allow)
            return
        }
        let internalHosts = ["xiao-yang-520.github.io", "github.com", "githubusercontent.com"]
        let isInternal = internalHosts.contains { url.host?.hasSuffix($0) ?? false }
        if navigationAction.navigationType == .linkActivated, !isInternal {
            UIApplication.shared.open(url)
            decisionHandler(.cancel)
            return
        }
        decisionHandler(.allow)
    }

    func webView(_ webView: WKWebView, didFailProvisionalNavigation navigation: WKNavigation!, withError error: Error) {
        hideSplash()
        let alert = UIAlertController(title: "打不开页面", message: "请检查网络后重试。", preferredStyle: .alert)
        alert.addAction(UIAlertAction(title: "重试", style: .default) { _ in
            var request = URLRequest(url: self.home)
            request.cachePolicy = .reloadIgnoringLocalCacheData
            webView.load(request)
        })
        present(alert, animated: true)
    }
}

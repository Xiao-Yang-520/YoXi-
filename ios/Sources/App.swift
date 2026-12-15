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

/// 原生启动页：整屏星空底图 + 底部图标与名字 + 右上角跳过倒计时
final class SplashView: UIView {

    private let art = UIImageView()
    private let shade = UIView()
    private let foot = UIStackView()
    private let iconView = UIImageView()
    private let nameLabel = UILabel()
    private let skipPill = UIView()
    private let skipLabel = UILabel()

    private var timer: Timer?
    private var left = 3
    private var countdownDone = false
    private weak var owner: WebViewController?
    var onFinish: (() -> Void)?

    init(owner: WebViewController) {
        self.owner = owner
        super.init(frame: UIScreen.main.bounds)
        backgroundColor = UIColor(red: 0.039, green: 0.043, blue: 0.055, alpha: 1)

        art.image = SplashView.bundleImage("LaunchArt")
        art.contentMode = .scaleAspectFill
        art.clipsToBounds = true
        art.backgroundColor = backgroundColor

        // 底部压暗一层，保证底部图标与名字读得清
        shade.backgroundColor = .clear
        shade.isUserInteractionEnabled = false

        iconView.image = SplashView.bundleImage("splash-icon")
        iconView.contentMode = .scaleAspectFit
        iconView.layer.cornerRadius = 12
        iconView.clipsToBounds = true

        nameLabel.text = "苹果工具箱"
        nameLabel.font = .systemFont(ofSize: 20, weight: .semibold)
        nameLabel.textColor = UIColor(red: 0.97, green: 0.97, blue: 0.98, alpha: 1)

        foot.axis = .horizontal
        foot.spacing = 12
        foot.alignment = .center
        foot.addArrangedSubview(iconView)
        foot.addArrangedSubview(nameLabel)

        // 倒计时只用普通标签，不用按钮：系统按钮每秒换字会带淡入动画，看着就是一闪一闪
        skipPill.backgroundColor = UIColor(white: 1, alpha: 0.14)
        skipPill.layer.cornerRadius = 16
        skipPill.clipsToBounds = true
        skipPill.isUserInteractionEnabled = false

        skipLabel.text = "跳过 3"
        skipLabel.font = .monospacedDigitSystemFont(ofSize: 13, weight: .medium)
        skipLabel.textColor = UIColor(white: 1, alpha: 0.92)
        skipLabel.textAlignment = .center
        skipLabel.isUserInteractionEnabled = false
        skipLabel.translatesAutoresizingMaskIntoConstraints = false
        skipPill.addSubview(skipLabel)

        [art, shade, foot, skipPill].forEach {
            $0.translatesAutoresizingMaskIntoConstraints = false
            addSubview($0)
        }

        NSLayoutConstraint.activate([
            art.topAnchor.constraint(equalTo: topAnchor),
            art.bottomAnchor.constraint(equalTo: bottomAnchor),
            art.leadingAnchor.constraint(equalTo: leadingAnchor),
            art.trailingAnchor.constraint(equalTo: trailingAnchor),

            shade.topAnchor.constraint(equalTo: topAnchor),
            shade.bottomAnchor.constraint(equalTo: bottomAnchor),
            shade.leadingAnchor.constraint(equalTo: leadingAnchor),
            shade.trailingAnchor.constraint(equalTo: trailingAnchor),

            iconView.widthAnchor.constraint(equalToConstant: 52),
            iconView.heightAnchor.constraint(equalToConstant: 52),

            // 图标与名字贴到屏幕底部
            foot.centerXAnchor.constraint(equalTo: centerXAnchor),
            foot.bottomAnchor.constraint(equalTo: safeAreaLayoutGuide.bottomAnchor, constant: -64),

            skipPill.topAnchor.constraint(equalTo: safeAreaLayoutGuide.topAnchor, constant: 8),
            skipPill.trailingAnchor.constraint(equalTo: trailingAnchor, constant: -18),
            skipPill.heightAnchor.constraint(equalToConstant: 32),
            skipPill.widthAnchor.constraint(equalToConstant: 84),

            skipLabel.centerXAnchor.constraint(equalTo: skipPill.centerXAnchor),
            skipLabel.centerYAnchor.constraint(equalTo: skipPill.centerYAnchor)
        ])

        foot.alpha = 0
        skipPill.alpha = 0
    }

    required init?(coder: NSCoder) { fatalError("init(coder:) has not been implemented") }

    private var shadeSize: CGSize = .zero

    override func layoutSubviews() {
        super.layoutSubviews()
        // 底部渐暗（用 layer 画，避免额外视图层级的模糊开销）
        // 只在尺寸变化时重画，避免每次布局都把整屏渐变重建一遍导致闪一下
        guard shadeSize != bounds.size || shade.layer.sublayers?.isEmpty != false else { return }
        shadeSize = bounds.size
        shade.layer.sublayers?.forEach { $0.removeFromSuperlayer() }
        let g = CAGradientLayer()
        g.name = "shade"
        g.frame = bounds
        g.colors = [
            UIColor(white: 0, alpha: 0.35).cgColor,
            UIColor(white: 0, alpha: 0.0).cgColor,
            UIColor(white: 0, alpha: 0.10).cgColor,
            UIColor(white: 0, alpha: 0.62).cgColor
        ]
        g.locations = [0, 0.28, 0.62, 1]
        shade.layer.addSublayer(g)
    }

    func start() {
        UIView.animate(withDuration: 0.32, delay: 0, options: [.curveEaseOut]) {
            self.foot.alpha = 1
        }
        // 倒计时胶囊直接出现，不做淡入，避免和每秒换字叠在一起看着闪
        skipPill.alpha = 1

        timer?.invalidate()
        timer = Timer.scheduledTimer(withTimeInterval: 1.0, repeats: true) { [weak self] t in
            guard let self = self else { t.invalidate(); return }
            self.left -= 1
            // 不做动画，直接换文字
            UIView.performWithoutAnimation {
                self.skipLabel.text = self.left > 0 ? "跳过 \(self.left)" : "跳过"
                self.skipLabel.layoutIfNeeded()
            }
            if self.left <= 0 {
                t.invalidate()
                self.countdownDone = true
                self.owner?.splashCountdownFinished()
            }
        }
    }

    func stopTimer() { timer?.invalidate(); timer = nil }

    @objc private func tapSkip() {
        // 保留入口但不响应点击：跳过只由倒计时结束触发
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

    private var countdownDone = false
    private var webReady = false
    private var splashGone = false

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
        uc.add(self, name: "update")
        uc.add(self, name: "open")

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

        // 启动页盖在网页上一层：整屏星空，第一帧就是画面，不闪白
        let sp = SplashView(owner: self)
        sp.translatesAutoresizingMaskIntoConstraints = false
        view.addSubview(sp)
        NSLayoutConstraint.activate([
            sp.leadingAnchor.constraint(equalTo: view.leadingAnchor),
            sp.trailingAnchor.constraint(equalTo: view.trailingAnchor),
            sp.topAnchor.constraint(equalTo: view.topAnchor),
            sp.bottomAnchor.constraint(equalTo: view.bottomAnchor)
        ])
        splash = sp
        sp.start()

        var request = URLRequest(url: home)
        request.cachePolicy = .reloadIgnoringLocalCacheData
        webView.load(request)

        // 兜底：12 秒还没好也把启动页撤掉
        DispatchQueue.main.asyncAfter(deadline: .now() + 12.0) { [weak self] in
            self?.hideSplash()
        }
    }

    deinit {
        webView?.configuration.userContentController.removeScriptMessageHandler(forName: "splash")
        webView?.configuration.userContentController.removeScriptMessageHandler(forName: "update")
    }

    // 倒计时走完
    func splashCountdownFinished() {
        countdownDone = true
        tryHide()
    }

    // 用户点了跳过
    func splashSkipTapped() {
        countdownDone = true
        hideSplash()
    }

    private func tryHide() {
        // 倒计时结束且网页已就绪才撤，避免露出空白
        if countdownDone && webReady { hideSplash() }
    }

    private func hideSplash() {
        guard !splashGone else { return }
        splashGone = true
        guard let sp = splash else { return }
        splash = nil
        sp.stopTimer()
        UIView.animate(withDuration: 0.32, delay: 0, options: [.curveEaseOut]) {
            sp.alpha = 0
        } completion: { _ in
            sp.removeFromSuperview()
        }
    }

    override var preferredStatusBarStyle: UIStatusBarStyle { .lightContent }
    override var prefersHomeIndicatorAutoHidden: Bool { false }

    func userContentController(_ userContentController: WKUserContentController, didReceive message: WKScriptMessage) {
        if message.name == "splash" {
            webReady = true
            tryHide()
            return
        }
        if message.name == "update" {
            handleUpdate(message.body)
            return
        }
        if message.name == "open" {
            // 网页点「仓库 / 群 / 官网」：交给 Safari 打开，应用内不跳走
            guard let dict = message.body as? [String: Any],
                  let raw = dict["url"] as? String,
                  let url = URL(string: raw) else { return }
            UIApplication.shared.open(url, options: [:], completionHandler: nil)
        }
    }

    /// 网页层发来更新请求：{ type: "ipa", url: "...", name: "..." }
    private func handleUpdate(_ body: Any) {
        guard let dict = body as? [String: Any],
              let raw = dict["url"] as? String,
              let url = URL(string: raw) else { return }
        let name = (dict["name"] as? String) ?? "ToolBox.ipa"
        IPADownloader.shared.start(url: url, fileName: name, presenter: self)
    }

    func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) {
        // 网页自己会发 ready；这里再兜一层
        DispatchQueue.main.asyncAfter(deadline: .now() + 1.2) { [weak self] in
            guard let self = self else { return }
            self.webReady = true
            self.tryHide()
        }
    }

    func webView(_ webView: WKWebView,
                 decidePolicyFor navigationAction: WKNavigationAction,
                 decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
        guard let url = navigationAction.request.url else {
            decisionHandler(.allow)
            return
        }
        // 只有自己的站点算站内；github / 群 / 其它外链一律交给系统浏览器
        let internalHosts = ["xiao-yang-520.github.io", "githubusercontent.com"]
        let isInternal = internalHosts.contains { url.host?.hasSuffix($0) ?? false }
        if navigationAction.navigationType == .linkActivated, !isInternal {
            UIApplication.shared.open(url)
            decisionHandler(.cancel)
            return
        }
        decisionHandler(.allow)
    }

    func webView(_ webView: WKWebView, didFailProvisionalNavigation navigation: WKNavigation!, withError error: Error) {
        webReady = true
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

/// 应用内下载安装包：带进度提示，下完直接弹系统分享面板（存到文件 / AirDrop）
final class IPADownloader: NSObject, URLSessionDownloadDelegate {

    static let shared = IPADownloader()

    private var session: URLSession?
    private var alert: UIAlertController?
    private var fileName = "ToolBox.ipa"
    private weak var presenter: UIViewController?

    func start(url: URL, fileName: String, presenter: UIViewController) {
        self.fileName = fileName
        self.presenter = presenter

        let cfg = URLSessionConfiguration.default
        cfg.timeoutIntervalForRequest = 30
        cfg.timeoutIntervalForResource = 300
        session?.invalidateAndCancel()
        session = URLSession(configuration: cfg, delegate: self, delegateQueue: .main)

        let a = UIAlertController(title: "正在下载安装包", message: "0%", preferredStyle: .alert)
        a.addAction(UIAlertAction(title: "取消", style: .cancel) { [weak self] _ in
            self?.session?.invalidateAndCancel()
            self?.session = nil
            self?.alert = nil
        })
        alert = a
        presenter.present(a, animated: true)

        var req = URLRequest(url: url)
        req.cachePolicy = .reloadIgnoringLocalCacheData
        session?.downloadTask(with: req).resume()
    }

    func urlSession(_ session: URLSession, downloadTask: URLSessionDownloadTask,
                    didWriteData bytesWritten: Int64, totalBytesWritten: Int64,
                    totalBytesExpectedToWrite: Int64) {
        guard totalBytesExpectedToWrite > 0 else { return }
        let p = Double(totalBytesWritten) / Double(totalBytesExpectedToWrite)
        let mb = Double(totalBytesWritten) / 1_048_576.0
        alert?.message = String(format: "%.0f%%　%.1f MB", p * 100, mb)
    }

    func urlSession(_ session: URLSession, downloadTask: URLSessionDownloadTask,
                    didFinishDownloadingTo location: URL) {
        let dir = FileManager.default.temporaryDirectory
        let dest = dir.appendingPathComponent(fileName)
        try? FileManager.default.removeItem(at: dest)
        do {
            try FileManager.default.moveItem(at: location, to: dest)
        } catch {
            alert?.dismiss(animated: true)
            alert = nil
            return
        }
        alert?.dismiss(animated: true) { [weak self] in
            guard let self = self, let host = self.presenter else { return }
            self.alert = nil
            self.session?.finishTasksAndInvalidate()
            self.session = nil
            let share = UIActivityViewController(activityItems: [dest], applicationActivities: nil)
            if let pop = share.popoverPresentationController {
                pop.sourceView = host.view
                pop.sourceRect = CGRect(x: host.view.bounds.midX, y: host.view.bounds.maxY, width: 1, height: 1)
            }
            host.present(share, animated: true)
        }
    }

    func urlSession(_ session: URLSession, task: URLSessionTask, didCompleteWithError error: Error?) {
        guard let error = error else { return }
        if (error as NSError).code == NSURLErrorCancelled { return }
        alert?.message = "下载失败，请检查网络"
        alert?.addAction(UIAlertAction(title: "好", style: .default))
    }
}

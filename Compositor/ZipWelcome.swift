import WebKit
import AppKit

@MainActor final class ZipWelcome: NSObject, WKScriptMessageHandlerWithReply, NSWindowDelegate {
    static let shared = ZipWelcome()
    let prefs = UserDefaults.standard
    let version = "2026-12-30.1"
    var agreed: Bool { prefs.string(forKey: "zipAgreement") == version }
    var ready: Bool { agreed && prefs.string(forKey: "zipFinished") == version }
    var current: NSWindow?
    func show(replay: Bool = false) {
        if current != nil || (ready && !replay) { return }
        guard let root = Bundle.main.resourceURL else { return }
        if replay { prefs.removeObject(forKey:"zipStep") }
        let cfg = WKWebViewConfiguration()
        cfg.websiteDataStore = .nonPersistent()
        cfg.userContentController.addScriptMessageHandler(self, contentWorld: .page, name: "zip")
        let view = WKWebView(frame:.zero,configuration:cfg)
        let window = NSWindow(contentRect:NSRect(x:0,y:0,width:870,height:600),styleMask:[.titled,.closable,.resizable],backing:.buffered,defer:false)
        window.title = "Welcome to Zip Photo"
        window.isReleasedWhenClosed = false
        window.contentView = view
        window.delegate = self
        current = window
        window.center()
        let dir = root.appendingPathComponent("welcome")
        view.loadFileURL(dir.appendingPathComponent("welcome.html"),allowingReadAccessTo:dir)
        NSApp.activate(ignoringOtherApps:true)
        NSApp.runModal(for:window)
        current = nil
        window.orderOut(nil)
        cfg.userContentController.removeScriptMessageHandler(forName:"zip",contentWorld:.page)
        if !ready { exit(0) }
    }
    func windowShouldClose(_ sender:NSWindow)->Bool { NSApp.stopModal(); return false }
    func read(_ name:String) {
        guard ["terms","privacy","credits"].contains(name),let url=Bundle.main.url(forResource:name,withExtension:"md",subdirectory:"legal"),
              let text=try? String(contentsOf:url,encoding:.utf8) else { NSSound.beep();return }
        let a=NSAlert()
        a.messageText=name.capitalized
        let scroll=NSTextView.scrollableTextView()
        scroll.frame=NSRect(x:0,y:0,width:500,height:310)
        if let t=scroll.documentView as? NSTextView {t.string=text;t.isEditable=false;t.font = .systemFont(ofSize:14)}
        a.accessoryView=scroll
        a.addButton(withTitle:"Done")
        a.runModal()
    }
    func userContentController(_ c:WKUserContentController,didReceive message:WKScriptMessage,replyHandler reply:@escaping @MainActor (Any?,String?)->Void) {
        guard message.frameInfo.isMainFrame, message.frameInfo.request.url?.isFileURL == true,
              let b=message.body as? [String:String],let act=b["act"] else { reply(nil,"Invalid request");return }
        let value=b["value"] ?? ""
        switch act {
        case "state": reply(["agreed":agreed,"at":prefs.string(forKey:"zipStep") ?? "meet","still":NSWorkspace.shared.accessibilityDisplayShouldReduceMotion] as [String:Any],nil);return
        case "read": read(value)
        case "at": prefs.set(value,forKey:"zipStep")
        case "agree": prefs.set(version,forKey:"zipAgreement")
        case "finish" where agreed:
            prefs.set(version,forKey:"zipFinished")
            prefs.removeObject(forKey:"zipStep")
            NSApp.stopModal()
        default: reply(nil,"Please accept the terms first");return
        }
        reply(true,nil)
    }
}

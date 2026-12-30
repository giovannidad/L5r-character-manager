import PDFKit
let a = CommandLine.arguments
let doc = PDFDocument(url: URL(fileURLWithPath: a[1]))!
var pages: [[String: Any]] = []
for p in Int(a[2])!...Int(a[3])! {
  var runs: [[Any]] = []
  if let s = doc.page(at: p - 1)?.attributedString {
    s.enumerateAttribute(NSAttributedString.Key("NSFont"), in: NSRange(location: 0, length: s.length)) { v, r, _ in
      let f = v as? NSFont
      runs.append([f?.fontName ?? "?", Double(f?.pointSize ?? 0), (s.string as NSString).substring(with: r)])
    }
  }
  pages.append(["page": p, "runs": runs])
}
FileHandle.standardOutput.write(try! JSONSerialization.data(withJSONObject: pages))

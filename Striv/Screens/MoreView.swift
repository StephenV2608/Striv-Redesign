import SwiftUI
import StrivKit

struct MoreView: View {
    @Environment(FeedStore.self) private var store
    @Environment(\.dismiss) private var dismiss

    private let links: [(String, String, String)] = [
        ("Broadcast your school's events", "megaphone", "https://striv.tv/product/"),
        ("Resources & blog", "newspaper", "https://striv.tv/blog/"),
        ("Support", "questionmark.circle", "https://striv.tv/support/"),
        ("Contact us", "envelope", "https://striv.tv/contact/"),
        ("Privacy policy", "hand.raised", "https://striv.tv/privacy-policy/"),
        ("Terms of service", "doc.text", "https://striv.tv/terms-of-service/"),
    ]

    var body: some View {
        @Bindable var prefs = store.prefs
        NavigationStack {
            List {
                Section("Appearance") {
                    Picker("Appearance", selection: $prefs.appearance) {
                        Text("System").tag(Appearance.system)
                        Text("Light").tag(Appearance.light)
                        Text("Dark").tag(Appearance.dark)
                    }
                    .pickerStyle(.segmented)
                    .listRowBackground(Palette.card)
                }
                Section("On striv.tv") {
                    ForEach(links, id: \.2) { title, icon, url in
                        Link(destination: URL(string: url)!) {
                            Label(title, systemImage: icon).font(.inter(16)).foregroundStyle(Palette.text)
                        }
                        .listRowBackground(Palette.card)
                    }
                }
                Section {
                    Text("Striv \(Bundle.main.infoDictionary?["CFBundleShortVersionString"] as? String ?? "") · Education-based live streaming")
                        .font(.inter(12)).foregroundStyle(Palette.muted)
                        .listRowBackground(Color.clear)
                }
            }
            .scrollContentBackground(.hidden)
            .background(Palette.bg)
            .navigationTitle("More")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar { ToolbarItem(placement: .confirmationAction) { Button("Done") { dismiss() }.tint(Palette.orangeText) } }
        }
        .presentationDetents([.medium, .large])
    }
}

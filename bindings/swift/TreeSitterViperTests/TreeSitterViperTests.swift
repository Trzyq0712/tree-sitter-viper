import XCTest
import SwiftTreeSitter
import TreeSitterViper

final class TreeSitterViperTests: XCTestCase {
    func testCanLoadGrammar() throws {
        let parser = Parser()
        let language = Language(language: tree_sitter_viper())
        XCTAssertNoThrow(try parser.setLanguage(language),
                         "Error loading Viper grammar")
    }
}

package tree_sitter_viper_test

import (
	"testing"

	tree_sitter "github.com/tree-sitter/go-tree-sitter"
	tree_sitter_viper "github.com/tree-sitter/tree-sitter-viper/bindings/go"
)

func TestCanLoadGrammar(t *testing.T) {
	language := tree_sitter.NewLanguage(tree_sitter_viper.Language())
	if language == nil {
		t.Errorf("Error loading Viper grammar")
	}
}

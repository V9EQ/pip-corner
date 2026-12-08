UUID := pip-corner@v9eq.github.io
STAGE := $(CURDIR)/.build/extension
BUNDLE := dist/$(UUID).shell-extension.zip

.PHONY: all check test test-shell pack install clean

all: pack

check:
	@set -e; for file in src/*.js tests/*.js; do node --input-type=module --check < "$$file"; done
	node -e 'if (require("./src/metadata.json").uuid !== "$(UUID)") process.exit(1)'
	glib-compile-schemas --strict --dry-run schemas
	sh -n tests/shell.sh

test: check
	gjs -m tests/geometry.js
	gjs -m tests/matching.js

test-shell: pack
	sh tests/shell.sh "$(abspath $(BUNDLE))" "$(CURDIR)/tests/shell.js"

pack: check
	rm -rf "$(STAGE)"
	mkdir -p "$(STAGE)" dist
	cp -R src/. schemas LICENSE "$(STAGE)/"
	gnome-extensions pack --force --out-dir=dist \
		--extra-source=geometry.js --extra-source=matching.js --extra-source=windows.js \
		--extra-source=LICENSE "$(STAGE)"

install: pack
	gnome-extensions install --force "$(BUNDLE)"
	@echo 'Log out and back in, then run: gnome-extensions enable $(UUID)'

clean:
	rm -rf .build dist

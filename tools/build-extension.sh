#!/bin/sh
# Rebuilds the parts of extension/ that come from the website's code. Run from the website folder after npm install.
set -e
npx esbuild src/js/panel.js --bundle --format=iife --charset=utf8 --outfile=extension/panel.js --log-level=error
cp src/js/dictionary.js extension/dictionary.js

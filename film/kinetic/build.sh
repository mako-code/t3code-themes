#!/bin/bash
set -e
mkdir -p work/{check,art}
clang++ -O3 -std=c++17 -fobjc-arc -framework Foundation -framework Metal -framework MetalKit metal.mm -o work/metal
work/metal </dev/null

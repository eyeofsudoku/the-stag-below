#!/bin/sh
# Before every update: give it a new number, in index.html and version.txt.
v=$(date -u +%y%m%d%H%M%S); sed -i "s/const VERSION = '[0-9]*'/const VERSION = '$v'/" index.html && echo $v > version.txt && echo $v

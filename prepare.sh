#!/bin/sh
set -eu
mkdir -p public/wheels
python3 -m pip download --no-deps --only-binary=:all: -d public/wheels fastapi==0.115.12 starlette==0.46.2

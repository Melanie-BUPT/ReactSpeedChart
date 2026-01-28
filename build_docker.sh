#!/bin/bash
NAMESPACE="${1:-codebase_b575_app}"
docker build -t "$NAMESPACE" .

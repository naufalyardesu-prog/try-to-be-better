#!/bin/bash
# Nyalain dua server tiruan: bash uji/nyala.sh
cd "$(dirname "$0")/.."; pkill -f uji/gas-tiruan.mjs; pkill -f uji/vercel-tiruan.mjs; sleep .3
export GAS_URL=http://localhost:8941/exec NO_PROXY=localhost no_proxy=localhost; unset VERCEL
nohup node uji/gas-tiruan.mjs > /tmp/gas.log 2>&1 & nohup node uji/vercel-tiruan.mjs > /tmp/vercel.log 2>&1 & sleep 1; curl -s --noproxy localhost localhost:8940/ | head -c 60; echo

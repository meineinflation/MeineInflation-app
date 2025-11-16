#!/bin/bash
# Automatically answer "Proceed anonymously" for Expo login prompt
(echo "" && sleep 2 && echo "" && sleep 2 && printf "\x1B\x5B\x42" && sleep 1 && printf "\n") | npx expo start --tunnel

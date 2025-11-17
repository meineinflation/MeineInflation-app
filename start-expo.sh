#!/bin/bash
# Automatically answer prompts by simulating keyboard input
(
  # Wait for the login prompt
  sleep 8
  # Press Down Arrow to select "Proceed anonymously"
  printf '\x1b[B'
  sleep 0.5
  # Press Enter to confirm
  printf '\n'
  sleep 2
  # Just in case there are more prompts, send another Enter
  printf '\n'
) | npx expo start --tunnel 2>&1

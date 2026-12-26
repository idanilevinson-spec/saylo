#!/bin/bash
# prints the SQL files of a checkout in the order they were applied
cd "$1/supabase"
echo schema.sql
for n in $(seq -w 1 49); do ls migrations/0${n}_*.sql 2>/dev/null; done
for n in $(seq -w 1 49); do ls seed/0${n}_*.sql 2>/dev/null; done
for n in $(seq -w 50 99); do ls migrations/0${n}_*.sql seed/0${n}_*.sql 2>/dev/null; done

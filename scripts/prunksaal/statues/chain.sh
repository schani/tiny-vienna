cd ~/.cache/tw-scratch/prunksaal/stat
for n in "$@"; do bash sg.sh ${n%:*} 2048 ${n#*:} >> out/${n%:*}.log 2>&1; done; echo CHAIN DONE

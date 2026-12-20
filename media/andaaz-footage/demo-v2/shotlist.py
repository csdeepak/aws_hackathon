"""Write SHOT-LIST.csv from build.SHOTS (film in/out, source file, source in/out)."""
import csv, build
rows=[["#","film_in","film_out","seconds","source","src_in_frame","src_out_frame","slot","slot_title"]]
S=build.SHOTS
for j,(a,name,start,*info) in enumerate(S):
    b=S[j+1][0] if j+1<len(S) else 145
    n=round(b*24)-round(a*24)
    src="end card" if name=="end" else name+".mp4"
    rows.append([j+1,build.clock(a),build.clock(b),round(b-a,3),src,"" if name=="end" else start,
                 "" if name=="end" else start+n,info[0] if info else "",info[1].replace("\n"," ") if info else ""])
with open(build.HERE/"SHOT-LIST.csv","w",encoding="utf8",newline="") as f:
    csv.writer(f,lineterminator="\n").writerows(rows)
print(len(rows)-1,"shots")

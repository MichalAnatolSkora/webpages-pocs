import glob,os,sys
from PIL import Image
for p in glob.glob(sys.argv[1]+"_*.png"):
    if os.path.exists(p+".ok"): continue
    try: Image.open(p).load(); open(p+".ok","w").close()
    except Exception: os.remove(p); print("uszkodzona, od nowa:",p)

"""List tracked visual inputs, duplicates and dimensions without decoding scenes."""
from hashlib import sha256
from pathlib import Path
from subprocess import check_output
from struct import unpack
from zipfile import ZipFile

root=Path(__file__).resolve().parents[1]
files=check_output(['git','ls-files','-z'],cwd=root).decode().split('\0')
print('file\tsize\tsha256\tduplicate of')
seen={}
for name in sorted(files):
    p=root/name
    if p.suffix.lower() not in ('.png','.webp','.jpg','.jpeg','.gif','.zip'):continue
    data=p.read_bytes()
    digest=sha256(data).hexdigest()
    if p.suffix=='.zip':
        with ZipFile(p) as z:size=f'{len(z.infolist())} entries'
    elif p.suffix.lower()=='.gif':size='%dx%d'%unpack('<HH',data[6:10])
    elif p.suffix=='.png':size='%dx%d'%unpack('>II',data[16:24])
    else:size=check_output(['identify','-ping','-format','%wx%h',str(p)]).decode()
    print(name,size,digest,seen.get(digest,'-'),sep='\t')
    seen.setdefault(digest,name)

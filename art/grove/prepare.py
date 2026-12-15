"""Regenerate isolated production props with ImageMagick 6."""
from pathlib import Path
from subprocess import run

root = Path(__file__).parent.parent/'grass'
# First of eight acorn poses. Exclude the moss, numbering and dark backdrop.
contour = 'M10,19 C6,9 19,2 25,2 C40,2 49,13 45,25 L42,28 Q36,42 23,42 L21,43 L19,40 Q7,36 10,19 Z'
run(['convert',str(root.resolve().parents[2]/'Everloom Art Library/Shared/Vegetation/Animation sheets/Autumn Leaves and Seeds Animation Sheet.png'),
     '-crop','56x50+808+730','+repage','-alpha','off',
     '(', '-size','56x50','xc:black','-fill','white','-draw',f"path '{contour}'",'-alpha','off',')',
     '-compose','CopyOpacity','-composite','-strip','-define','png:exclude-chunks=date,time',
     'PNG32:'+str(root/'acorn.png')],check=True)

# CopyOpacity can otherwise silently copy an opaque mask alpha channel.
from subprocess import check_output
alpha = check_output(['convert',str(root/'acorn.png'),'-alpha','extract','-depth','8','gray:-'])
assert len(alpha)==56*50 and alpha[25*56+25]==255
assert all(a==0 for i,a in enumerate(alpha) if i%56 in (0,55) or i//56 in (0,49))

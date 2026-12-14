"""Ilustraciones del guion del Capítulo 2 (Z-Image, estilo novela gráfica conceptual)."""
import subprocess, sys

SUF = (", stylized graphic novel concept illustration, bold ink lines, flat cel shading with hard shadows, "
       "mostly black and bone white with deep crimson and rusted gold accents, minimal background of abstract "
       "angular shapes, dark and ominous")

P = {
 'portada': "A colossal casino tower at night rising over a dark sprawling city district, giant glowing billboard of a smiling idol girl with ash blonde shoulder-length hair, pointed half-elf ears, a feather tiara and a frilly pink and white magical girl dress, a red thread tied on her little finger, rain, tiny silhouettes of people queueing at the entrance",
 'callejones': "A narrow back alley of a casino district at night, a cramped clinic with a blank glowing sign with no letters where poor people sit in a row hooked to tubes, their faces grey and sleepy, a gambling chip pressed in each hand, torn idol posters on the wall",
 'porton': "A heavy ornate gate of a luxury corporate district guarded by men in black suits, a single blackjack table set right in front of the gate under a harsh spotlight, a dealer waiting, four travellers in borrowed elegant clothes approaching",
 'mesa': "A high-stakes blackjack table in a luxurious dim casino hall, a stern woman croupier with ash-grey bob hair and a red hooded cloak dealing cards, across the table a tall thin red-skinned tiefling with curved horns in a grey tailcoat smiling with cards between his fingers, her shadow on the floor moves on its own",
 'meet': "A meet-and-greet room in a casino with pink carpet and an arch of balloons, an idol girl with ash blonde hair, pointed ears, a feather tiara and a frilly pink and white magical girl dress signing autographs at a table, a queue of fans with blank sleepy faces, a cat-like tabaxi girl in the queue staring at the idol, tension",
 'ruinas': "Abandoned underground corporate facility beneath a casino, long white corridor with broken lights, old sealed containment doors with corrupted number plates, new brass pipes from the casino above crudely bolted into the old machinery, flashlight beams",
 'celda_reina': "An empty containment cell staged like a tiny pink theatre with a throne and stage lights, along the walls glass display cases holding motionless discarded bodies of young women in magical-girl costumes, eerie and sad",
 'celda_laetitia': "A containment cell where a tiny laughing fairy with a huge witch hat floats inside a glass cylinder wired to brass casino machinery, the floor covered with small colorful wrapped gift boxes, pipes carrying golden light upward",
 'celda_capa': "An empty containment cell with deep claw marks on the walls and a torn-off number plate, a woman in a red hooded cloak standing in the doorway, her long shadow on the floor shaped like a wolf with a crown, her shadow raising an axe on its own",
 'final': "A casino stage in chaos, an enormous winged serpent covered in pink and black hearts rising above the empty seats, the small body of a blonde half-elf girl sunk into its chest with eyes closed and a red thread hanging from her finger, a tabaxi girl standing alone in front of it",
}

args = sys.argv[1:] or list(P)
for k in args:
    subprocess.run([r'C:\Users\Pc\ComfyUI-claude\venv\Scripts\python.exe', r'C:\Users\Pc\ComfyUI-claude\zimage.py',
                    P[k] + SUF, '--nombre', 'c2_' + k, '--ancho', '1536', '--alto', '864', '--semilla', '11'], check=False)

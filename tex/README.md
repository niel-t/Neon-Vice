# Photo materials

`photo-col.jpg` (colour) and `photo-nrm.jpg` (R,G = OpenGL normal, B = roughness) are vertical strips of 512x512 layers,
one per material, in the order of `PHOTO` in `next/three-renderer.js`. The colour of each layer is normalised so each
channel averages 128; the game tints it with the colour of the tile it replaces.

All from [Poly Haven](https://polyhaven.com), CC0 (public domain), downscaled from the 1k JPG sets:
clean_asphalt, concrete_pavers, coast_sand_01, painted_brick, marble_01, terrazzo_tiles, wood_floor, white_stucco.

To add one: append a 512x512 layer to both strips (same row) and an entry to `PHOTO` with the tiles it covers.

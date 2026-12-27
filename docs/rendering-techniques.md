# Rendering techniques, applied to Tiny Wien

Each technique from the list, judged for this city. State: 24 December 2026.

## What decides

1. **Parallel camera, 22–68° down.** The sky is never on screen, so it counts only through light, shadow and reflections. All view rays are parallel, so a flat pane reflects one single direction: highlights and plain environment maps only work on curved things (domes, statues, gold), flat glass needs a position-corrected image.
2. **The picture is as fine as the screen.** At 2× a 1600 × 1000 window has 6.4 million pixels. Detail below a pixel still turns to speckle, so it goes or is averaged.
3. **Triangles are the limit, pixels are not.** The city has 23 million corners. A frame therefore draws only what moves, over a stored picture of the rest (`stage.ts`). Phone-sized window (393 × 852), frame rate not capped by the screen, M2 Max with its processor slowed 2.5×, on a busy machine; no real phone was measured:

| | whole map | middle | Graben | close up | Graben, panning | turning | flying |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Everything drawn anew, frames per second | 46 | 42 | 48 | 44 | 37 | 42 | 36 |
| Stored picture, frames per second | 159 | 228 | 223 | 351 | 221 | 231 | 180 |

   Memory after start: 1.5 → 0.5 GB in the page, 1.1 → 0.8 GB on the graphics card.
4. **The city stands still.** 1,769 building records, 1,971 lamps and the ground never move, so light can be computed once and stored. Only sun, people and vehicles change.
5. **WebGL 2 in a browser.** No ray-tracing hardware, no mesh shaders, no compute.

## What was built

| | What |
| --- | --- |
| **Room** | A stored picture of all that stands still; colour and normals in one pass; map tiles; simplified meshes, trees and people from afar |
| **Light** | 3D grids of skylight, bounced light and lamplight over the whole map |
| **Sky** | Sun by date and hour; a small sky for reflections; the cathedral in the Haas-Haus glass |
| **Weather** | Four seasons, rain, snow, fog, Advent markets and street lights |
| **Motion and sound** | Wind, smoke, flags, water, small scenes, slow tour; bells, hooves, trams, crowd |

Verdicts: **Have** · **Later** = worth it, not built · **No**.

## Lighting

| Technique | Verdict | Here |
| --- | --- | --- |
| Global Illumination (GI) | Have | Skylight and sun with up to two bounces, stored in 3D grids (`lightGrid.ts`) |
| Real-time GI; DDGI (Dynamic Diffuse Global Illumination); Radiance Cache; Surfel GI; Voxel GI (VXGI); Lumen-style Hybrid GI | No | They exist for moving geometry and lights. Here only the sun moves; a few stored sun positions cover it |
| Baked GI; Irradiance Volumes; Light Probes | Have | One set of grids lights walls, people, trees and trams alike: 2 m cells for skylight and lamps, 4 m for bounced light, finer near the ground |
| Lightmaps | No | Need unique texture space for 137 ha of walls; the grid does not |
| Screen-Space GI (SSGI) | No | Loses the light when the wall behind the camera's edge leaves the screen |
| Multi-Bounce Indirect Light | Have | Narrow lanes are lit mostly by the opposite wall |
| Color Bleeding | Have | Walls tint the paving and each other; wall colours from the façade data, roofs and lawns from a picture taken from above |
| Sky Light | Have | One hemisphere light, dimmed by the grid |
| Skylight Occlusion | Have | Lanes and courtyards go dark, squares stay bright |
| Bent Normals; Spherical Harmonics (SH) Lighting | Have | The grid also stores where the open sky lies: four numbers per point |
| Image-Based Lighting (IBL) | Have | A painted sky from the colours of the hour, blurred by roughness |
| HDRI Environment Lighting | No | A photographed sky would not match three painted moods |
| Physical Sun & Sky | Have | Real sun path for each season; colours stay hand-picked by the height of the sun |
| Directional Light | Have | Sun, plus a weak fill |
| Point / Spot / Rect / Area Lights | Have | 1,971 lamps, the lit shops and the Christmas lights go into the grid, not into live lights |
| LTC Area Lights | No | Shop windows are the only case; the grid covers them |
| IES Light Profiles | Have | Simplified: cable lamps shine down, lanterns all round |
| Light Functions / Gobos / Cookies | Later | Leaf shadows under the Ring's avenue trees; cloud shadows |
| Emissive Lighting | Have | Windows, signs, lamps. Lamps and shops also light the street, through the grid |
| Practical Lights; Motivated Lighting | Have | All light at night comes from a lamp, a shop or a floodlight |
| Three-Point Lighting | Have | For the statue on show only: a key light from the viewer's left |
| Rim Light | Have | The edge highlight plays this part and follows the sun |
| Bounce Card / Fill Light | Have | Real bounced light has replaced most of the blue fill |
| Light Portals | No | No interiors |
| Clustered Forward / Deferred Lighting; Tiled Lighting; Many-Light Sampling; ReSTIR; MegaLights-style Stochastic Lighting | No | For thousands of moving lights. Ours stand still; headlights glow but light no road |
| Light Leaking Prevention | Have | Cells inside a wall take the light just outside it |
| Physically Based Light Units (Lux, Lumens, Candela) | No | Moods are painted; only the ratios between lamp, shop and window matter |
| Kelvin Color Temperature | Have | Cable lamps nearly white, lanterns warm, the Stephansdom floodlit cool white, Oper and Neue Burg amber, as in night photographs |
| Time-of-Day Lighting | Have | Clock slider, seasons, and *Now* for the present moment in Vienna |

## Shadows & Occlusion

| Technique | Verdict | Here |
| --- | --- | --- |
| Shadow Maps; PCF Soft Shadows; Shadow Bias / Slope Bias | Have | One 4096 map that tightens around the view |
| Cascaded Shadow Maps (CSM); Cascade Blending; Virtual Shadow Maps | No | For perspective views with near and far. With parallel rays one resolution fits the whole screen |
| PCSS (Percentage-Closer Soft Shadows) | Later | The Dom's south tower throws a long shadow that should soften with distance |
| Contact Shadows; Screen-Space Shadows | Later | People and café tables, close up |
| Distance Field Shadows | No | Shadow map suffices |
| Capsule Shadows | No | People already cast shadows; nothing cheaper was needed |
| Ray-Traced Shadows | No | No hardware access |
| Cloud Shadows | Have | Soft patches drifting with the wind |
| Ambient Occlusion (AO); Baked AO | Have | Same as skylight occlusion, from the same grid |
| SSAO; HBAO+; GTAO; Horizon-Based Occlusion | Later | For under cornices and awnings, too small for the grid. GTAO first if wanted, close up only |
| Ray-Traced AO (RTAO); Distance Field AO | No | The grid does this in advance |
| Specular Occlusion | Have | Sky reflections fade where little sky is seen |
| Micro-Shadowing | No | Below pixel size |

## Reflections

| Technique | Verdict | Here |
| --- | --- | --- |
| Screen-Space Reflections (SSR) | Have | Wet paving mirrors façades, lamps and people straight up the screen |
| Hi-Z SSR; Stochastic SSR | No | Speed-ups and blur that wet ground alone does not need |
| Reflection Probes; Reflection Captures; Box-Projected / Parallax-Corrected Cubemaps | Have | One picture of the cathedral, drawn onto the Haas-Haus glass. A liberty: from this height the glass would mirror the paving, and the curve would cut the picture into strips |
| Planar Reflections | Later | Burggarten pond; redraws the scene, so only a cut-down one |
| Ray-Traced Reflections; Hybrid Reflections (SSR + RT Fallback) | No | No hardware access |
| Glossy Reflections | Have | Copper domes, gilding and car roofs take the painted sky |
| Fresnel | Have | Comes with the standard materials now that there is a sky to reflect |
| Specular Highlights | Have | Sun only |
| Specular Anti-Aliasing | Have | Averaging samples per pixel keeps gold calm; nothing more was needed |

## Ray Tracing & Path Tracing

| Technique | Verdict | Here |
| --- | --- | --- |
| Hardware Ray Tracing; Ray Queries / Inline Ray Tracing; TLAS / BLAS; RT Reflections; RT Shadows; RT Translucency; RT Caustics; RT Global Illumination (RTGI) | No | Not available in the browser |
| BVH (Bounding Volume Hierarchy) | No | The bake runs over a height map of the city on the graphics card, which needs none |
| Path Tracing | No | Same; there is no offline bake and no reference picture |
| Importance Sampling | No | Evenly spread directions sufficed: 20 for skylight, 36 for bounced light |
| Denoising; SVGF / Temporal Denoiser; NRD-style Denoising | No | A bake just takes more samples |
| Blue Noise Sampling | No | The ordered 4 × 4 dither is the style |

## Materials & Surfaces

| Technique | Verdict | Here |
| --- | --- | --- |
| PBR (Physically Based Rendering); Metallic / Roughness Workflow; GGX / Microfacet BRDF; Albedo / Base Color | Have | Standard materials |
| Normal Maps; Detail Normal Maps; Roughness Maps; Height Maps; Micro-Displacement; Detail Textures | Have | Paving: each stone's crown, slant and joints are worked out in the shader |
| Parallax Occlusion Mapping (POM) | Later | Cheap depth for window reveals of the ordinary buildings, close up |
| Displacement; Tessellation | No | Adds triangles, the one thing there is too much of |
| Triplanar Mapping | Have | Snow, puddles and dirt are placed by map position, not by texture |
| Layered Materials; Material Blending; Height-Based Blending | Have | Dirt, wet and snow as one shared layer over everything |
| Vertex Color Blending | Have | Colours of most small parts |
| Clear Coat | Later | Fiaker carriages and cars |
| Anisotropy; Sheen; Thin-Film Iridescence; Multi-Scatter Energy Compensation | No | Not visible at this size |
| Subsurface Scattering (SSS); Screen-Space Subsurface Scattering | No | Marble statues would be the case; a warmer shadow tone does the same |
| Translucency; Two-Sided Foliage Shading | Have | Sun through the leaves. Awnings: no |
| Transmission | No | Palmenhaus glass is plainly see-through, enough |
| Texture Atlases; Tileable Textures; Procedural Materials | Have | All textures are drawn by code |
| Trim Sheets | Have | Shopfront mouldings |
| Texture Bombing / Anti-Tiling; Stochastic Texturing | Have | Paving is laid stone by stone and never repeats; grime mixes noise at two angles |
| Decals; Mesh Decals | Have | Road paint, manhole covers, lamp discs |
| Deferred Decals | No | Mesh decals suffice |
| Weathering; Grime / Dirt Masks; Wear & Tear / Edge Wear | Have | Soot, rain streaks, rising damp, lichen, moss, stains, cracked and mended asphalt; more on some houses than others. Placed by height, slope, shelter and noise, not from photographs |
| Curvature Maps | Have | The edge highlight and crease ink do this live |
| Wetness / Rain Puddles | Have | Darker, glossier paving with puddles. Puddles are placed by noise, not where the ground model has hollows |
| Snow Accumulation | Have | Whitens what faces up and sees the sky; a dusting on steep roofs, trodden patches on streets |
| Moss / Age Layers | Later | North-facing old tiles, lightly |

## Geometry & Detail

| Technique | Verdict | Here |
| --- | --- | --- |
| Level of Detail (LOD); HLOD (Hierarchical LOD); Mesh Simplification | Have | Meshes above 60,000 corners get a simplified twin for the overview, made in a worker at start; trees and people have far shapes |
| Virtual Geometry (Nanite-style); Meshlets / Cluster Culling; GPU-Driven Rendering | No | Needs compute shaders; tiles and three levels do the job |
| Indirect Draw | Later | Batched drawing exists in three.js; useful if draw calls become the limit; they now cost more than the triangles |
| Instancing | Have | Trees, people, furniture, chimneys |
| Hierarchical Instanced Meshes | Have | Instances outside the view are left out |
| Impostors; Octahedral Impostors; Billboards; Tree Impostors | Later | Simplified solid shapes for trees and people turned out cheap enough |
| Bevel / Chamfer Edges; Weighted Normals; Smoothing Groups | No | The edge highlight fakes bevels |
| Silhouette Detail | Have | Chimneys, dormers, finials, roof statues: the strongest cue at this scale |
| Kitbashing; Modular Assets | Have | Church, palace and Dom kits |
| Frustum Culling | Have | By 128 m tiles close up |
| Occlusion Culling; Hi-Z Occlusion | No | Seen from above, little is hidden |
| Distance Culling | Have | By size on screen: what is smaller than a pixel goes |
| Streaming | Later | Still loaded in full at start; only near statues load on demand |
| Virtual Texturing; Runtime Virtual Texturing; Texture Streaming | No | Few, small textures |
| Mipmapping | Have | Shop and street-sign atlases go without on purpose: neighbours would bleed |

## Atmosphere & Sky

| Technique | Verdict | Here |
| --- | --- | --- |
| Physical Sky Atmosphere; Rayleigh Scattering; Mie Scattering; Sky Dome; Star Field / Night Sky; Volumetric Clouds | No | The sky is never on screen |
| Aerial Perspective; Dust / Haze | Have | A little more haze towards the back of the overview |
| Height Fog; Exponential Height Fog | Have | Fog in the lanes, towers above it; its outlines go too |
| Volumetric Fog; Froxel Fog | No | Height fog with the light grid looks close enough |
| God Rays / Light Shafts; Crepuscular Rays | Later | Need a view toward the sun; possible as soft beams between Hofburg wings |
| Moonlight | Have | The moon now stands in the south-east |
| Weather System | Have | Clear, rain, snow, fog. Not tied to Vienna’s current weather |
| Rain / Snow Particles | Have | Streaks and flakes at three and four depths |
| Wind System | Have | One wind for trees, flags, awnings, smoke and falling leaves |
| Heat Shimmer | No | Vienna's streets rarely show it, and the camera looks from above |

## Water

| Technique | Verdict | Here |
| --- | --- | --- |
| FFT Ocean; Gerstner Waves; Shoreline Waves; Underwater Fog | No | One pond and some fountains; the Danube Canal is off the map |
| Ripples; Water Reflections; Depth-Based Water Color | Have | Burggarten pond |
| Foam | Have | Where fountain jets land |
| Water Caustics; Refraction | No | Too small |
| Flow Maps | Later | Water running over fountain steps, such as the Albrechtsbrunnen's |
| Wet Surfaces | Have | With rain |

## Foliage & Nature

| Technique | Verdict | Here |
| --- | --- | --- |
| Foliage Wind Animation; Vertex Wind | Have | Crowns lean and shiver as one |
| Pivot Painter | No | Crowns are single shapes |
| Grass Instancing; Grass Interaction | No | Blades are finer than a pixel at most distances |
| Foliage Translucency; Leaf Backlighting | Have | Crowns glow against a low sun |
| Alpha-to-Coverage | No | Crowns are solid meshes |
| Dithered LOD Transition | Later | Shapes switch at one zoom level |
| Procedural Scattering; Ground Cover | Have | Flower beds, lawns. Trees stand where the city's register has them |
| Biome Rules; Landscape Layers | No | A mapped city, not a landscape. No seasons by tree species |
| Rocks & Debris Scattering | Have | Autumn leaves under the trees, a few still falling. No grit in winter |
| Terrain Blending | Have | Streets follow the city's ground model, hills three times as high |

## Post-Processing & Camera

| Technique | Verdict | Here |
| --- | --- | --- |
| HDR Rendering; Tone Mapping; ACES; Filmic Tone Curve | Have | In the last pass |
| AgX | Later | ACES pushes lamps toward yellow and flattens the pale façades |
| Color Grading; LUTs | Have | Lift, gain, contrast and saturation by the height of the sun; no colour table |
| Auto-Exposure / Eye Adaptation; EV100 Exposure; Local Exposure | No | Moods set brightness; automatic changes while panning would distract |
| Bloom | Have | Around lamps, signs and windows |
| Lens Flare; Anamorphic Flare; Chromatic Aberration; Film Grain; Lens Distortion; Motion Blur; Per-Object Motion Blur | No | Photographic faults |
| Depth of Field (DoF); Bokeh | Later | Blurred top and bottom give a toy-model look, but for screenshots only |
| Vignette | Have | Faint |
| Sharpening | No | The picture has the screen's own resolution |
| Physical Camera (Aperture, Shutter, ISO); Focal Length / Sensor Size | No | A parallel camera has none |
| Cine Camera | Have | ▶, or after four minutes without a touch |
| Camera Shake | No | |
| White Balance | Have | Inside each mood's colours |

## Anti-Aliasing & Upscaling

| Technique | Verdict | Here |
| --- | --- | --- |
| MSAA | Have | Plain supersampling where the screen has one pixel per CSS pixel |
| TAA (Temporal Anti-Aliasing); TSR (Temporal Super Resolution); DLSS; FSR; XeSS; Temporal Reprojection; Jitter; Motion Vectors; Frame Generation | No | The still picture needs none of it; upscaling saves pixel work, which is not the limit |
| FXAA; SMAA | No | Blur the ink lines |
| Dynamic Resolution | No | Same reason. On slow computers reduce detail instead |

## Animation & Characters

| Technique | Verdict | Here |
| --- | --- | --- |
| Procedural Animation; Skeletal Animation; IK (Inverse Kinematics); Foot IK / Foot Placement | Have | The page says where each foot stands; the shader bends hip, knee and ankle to it, so feet do not slide. Doors and horses move in the shader too |
| State Machines | Have | Walk, wait, sit, photograph; pigeons take off |
| Control Rig; Full-Body IK; Motion Matching; Animation Blending; Blend Spaces; Root Motion; Motion Warping; Additive Animation; Retargeting | No | People are small on the screen; walking, standing and sitting are computed |
| Ragdoll; Physical Animation; Hair / Groom; Strand Hair; Facial Animation; Blend Shapes / Morph Targets; Eye Shading; Skin Shading | No | Same |
| Cloth Simulation | No | A sine wave does for flags |
| Secondary Motion | Have | Awnings and flags. Not horses’ tails or cable lamps |

## VFX & Physics

| Technique | Verdict | Here |
| --- | --- | --- |
| Particle Systems | Have | Smoke, steam, fountain drops |
| GPU Particles; Niagara-style VFX | Have | Smoke, leaves, snow and rain move in shaders alone |
| Flipbook Textures | Have | Hand-drawn steam and smoke in four pictures |
| Soft Particles; Fluid Simulation; Smoke / Fire Simulation | No | |
| Destruction; Fracture; Rigid Body Physics; Soft Body; Debris; Impact Effects | No | Nothing breaks here |
| Vehicle Physics | No | Cars follow the mapped lanes |
| Screen-Space Effects | Have | Ink, highlight and dither |

## Game Feel

| Technique | Verdict | Here |
| --- | --- | --- |
| Camera Lag / Smoothing; Easing Curves; Responsive Controls | Have | |
| Camera Look-Ahead | Have | Follows a tram or Fiaker with more of the way ahead |
| Juice; Squash & Stretch; Anticipation; Follow-Through | Have | A clicked building jumps and its lit windows flare; churches ring; pigeons fly up |
| Hit Stop; Screen Shake; Coyote Time; Input Buffering; Animation Canceling | No | For action games |
| Haptics / Rumble | No | |

## Audio

| Technique | Verdict | Here |
| --- | --- | --- |
| Ambient Soundscapes | Have | Crowd, traffic, birds, water, wind and rain by place, hour and season |
| Spatial Audio; Dynamic Mixing | Have | Listener at the view centre; zooming out leaves wind and bells |
| Procedural Audio | Have | Every sound is computed |
| Footstep Surface Detection | Have | For horses: setts or asphalt |
| Adaptive Music | Later | Faint, near the Staatsoper and buskers |
| HRTF; Occlusion / Obstruction; Reverb Zones; Convolution Reverb; Ambisonics; Doppler Effect | No | For a listener on the street, not above the roofs |

Browsers allow sound only after a click, so it needs a button, off by default.

## World Building

| Technique | Verdict | Here |
| --- | --- | --- |
| World Partition / Streaming; Level Instances | Have | Tiles for drawing, not for loading |
| Open World Streaming | No | 1.4 km² fits in memory |
| Procedural Content Generation (PCG); Road Generation; Set Dressing; Clutter / Props; Scale Reference | Have | From mapped data; people and trams give the scale |
| Data Layers | Have | Christmas markets and lights in winter, café gardens in the other seasons |
| Landscape Sculpting; Spline Tools | No | Terrain and roads come from the city's data |
| Environmental Storytelling | Have | Queue at the sausage stand, wedding at Peterskirche, evening dress at the Staatsoper |
| Composition; Leading Lines | Have | Landmark views and tour stops |
| Value Hierarchy; Silhouette Readability | Have | Dark lanes and simpler shapes have calmed the overview |
| Color Scripting | Have | Along the day; roof and façade colours stay as photographed |

## Performance

| Technique | Verdict | Here |
| --- | --- | --- |
| Frame Budget; GPU Profiling | Have | Figures above. The painting of new pictures shrinks its portions when a frame is missed |
| Draw Call Batching | Have | Static meshes merged by material; tiles must not undo it |
| Async Compute; Bindless Rendering | No | Not in WebGL 2 |
| PSO Precaching | Have | All programs are requested while the city is built and compile in parallel (`programs.ts`) |
| Shader Caching | Have | The browser does it; about 60 programs |
| Variable Rate Shading; Overdraw Reduction | No | Pixels are not the limit |
| Memory Streaming | No | |
| Render Graph | No | Few fixed passes need none |

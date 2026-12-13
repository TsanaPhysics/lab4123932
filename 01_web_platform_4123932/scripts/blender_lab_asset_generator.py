# -*- coding: utf-8 -*-
"""
scripts/blender_lab_asset_generator.py
Procedural 3D Laboratory Apparatus Generator for Blender & Blender-3D MCP
Course: 4123932 International Science Laboratory Management

Can be executed inside Blender via Text Editor, headless python,
or sent via the blender-3d MCP server tool: execute_blender_code
"""

import bpy
import math

def clean_scene():
    bpy.ops.object.select_all(action='SELECT')
    bpy.ops.object.delete(use_global=False)

def create_erlenmeyer_flask(name="Erlenmeyer_Flask", location=(0, 0, 0)):
    """Creates a realistic borosilicate Erlenmeyer flask with solidify thickness."""
    # Base circle
    bpy.ops.mesh.primitive_circle_add(vertices=32, radius=0.25, location=(location[0], location[1], location[2]))
    flask = bpy.context.active_object
    flask.name = name

    bpy.ops.object.mode_set(mode='EDIT')
    import bmesh
    bm = bmesh.from_edit_mesh(flask.data)

    # Fill base
    bmesh.ops.contextual_create(bm, geom=bm.verts)

    # Extrude conical body
    res = bmesh.ops.extrude_edge_only(bm, edges=bm.edges)
    verts_to_move = [v for v in res['geom'] if isinstance(v, bmesh.types.BMVert)]
    bmesh.ops.scale(bm, vec=(0.35, 0.35, 1.0), verts=verts_to_move)
    bmesh.ops.translate(bm, vec=(0, 0, 0.45), verts=verts_to_move)

    # Extrude cylindrical neck
    res2 = bmesh.ops.extrude_edge_only(bm, edges=[e for e in bm.edges if e.is_boundary])
    verts_neck = [v for v in res2['geom'] if isinstance(v, bmesh.types.BMVert)]
    bmesh.ops.translate(bm, vec=(0, 0, 0.20), verts=verts_neck)

    # Lip rim
    res3 = bmesh.ops.extrude_edge_only(bm, edges=[e for e in bm.edges if e.is_boundary])
    verts_lip = [v for v in res3['geom'] if isinstance(v, bmesh.types.BMVert)]
    bmesh.ops.scale(bm, vec=(1.15, 1.15, 1.0), verts=verts_lip)

    bmesh.update_edit_mesh(flask.data)
    bpy.ops.object.mode_set(mode='OBJECT')

    # Add Solidify modifier for glass wall thickness
    mod = flask.modifiers.new(name="GlassThickness", type='SOLIDIFY')
    mod.thickness = 0.012

    # Smooth shading
    for poly in flask.data.polygons:
        poly.use_smooth = True

    return flask

def create_bunsen_burner(name="Bunsen_Burner", location=(0.6, 0, 0)):
    """Creates a detailed Bunsen burner with heavy iron base and brass collar."""
    # Cast Iron Base
    bpy.ops.mesh.primitive_cylinder_add(vertices=24, radius=0.22, depth=0.04, location=(location[0], location[1], location[2] + 0.02))
    base = bpy.context.active_object
    base.name = f"{name}_Base"

    # Brass Collar
    bpy.ops.mesh.primitive_cylinder_add(vertices=24, radius=0.065, depth=0.06, location=(location[0], location[1], location[2] + 0.07))
    collar = bpy.context.active_object
    collar.name = f"{name}_BrassCollar"

    # Steel Barrel
    bpy.ops.mesh.primitive_cylinder_add(vertices=24, radius=0.045, depth=0.38, location=(location[0], location[1], location[2] + 0.28))
    barrel = bpy.context.active_object
    barrel.name = f"{name}_Barrel"

    return base

def export_assets_to_glb(filepath="assets/models/lab_apparatus_pack.glb"):
    """Exports all laboratory assets to glTF 2.0 binary (.glb) for Three.js."""
    bpy.ops.export_scene.gltf(
        filepath=filepath,
        export_format='GLB',
        use_selection=False,
        export_apply=True
    )
    print(f"Exported laboratory assets to: {filepath}")

if __name__ == "__main__":
    print("Building 3D Laboratory Assets in Blender...")
    clean_scene()
    flask = create_erlenmeyer_flask(location=(0, 0, 0))
    burner = create_bunsen_burner(location=(0.6, 0, 0))
    print("Procedural modeling complete!")

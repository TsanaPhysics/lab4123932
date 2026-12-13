import * as THREE from 'three';

/**
 * 3D Raycaster Interaction Handler (Hover Tooltips & Object Selection)
 */
export class LabInteraction {
  constructor(labScene, onSelectObject) {
    this.labScene = labScene;
    this.onSelectObject = onSelectObject;
    this.raycaster = new THREE.Raycaster();
    this.pointer = new THREE.Vector2();
    this.tooltip = document.getElementById('hover-tooltip');
    this.downPos = { x: 0, y: 0 };

    const dom = labScene.renderer.domElement;
    dom.addEventListener('pointermove', (e) => this._onMove(e));
    dom.addEventListener('pointerdown', (e) => {
      this.downPos.x = e.clientX;
      this.downPos.y = e.clientY;
    });
    dom.addEventListener('pointerup', (e) => this._onUp(e));
  }

  _updatePointer(e) {
    const rect = this.labScene.renderer.domElement.getBoundingClientRect();
    this.pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    this.pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
  }

  _pick() {
    this.raycaster.setFromCamera(this.pointer, this.labScene.camera);
    const visibleTargets = this.labScene.interactables.filter((o) => {
      let cur = o;
      while (cur) {
        if (cur.visible === false) return false;
        cur = cur.parent;
      }
      return true;
    });
    const hits = this.raycaster.intersectObjects(visibleTargets, false);
    return hits.length > 0 ? hits[0].object : null;
  }

  _onMove(e) {
    this._updatePointer(e);
    const hit = this._pick();
    if (hit && hit.userData && hit.userData.title) {
      this.labScene.renderer.domElement.style.cursor = 'pointer';
      this.tooltip.textContent = hit.userData.title;
      this.tooltip.style.left = `${e.clientX}px`;
      this.tooltip.style.top = `${e.clientY}px`;
      this.tooltip.classList.remove('hidden');
    } else {
      this.labScene.renderer.domElement.style.cursor = 'grab';
      this.tooltip.classList.add('hidden');
    }
  }

  _onUp(e) {
    const dist = Math.hypot(e.clientX - this.downPos.x, e.clientY - this.downPos.y);
    if (dist > 6) return; // Ignore orbit drag
    this._updatePointer(e);
    const hit = this._pick();
    if (hit && hit.userData && hit.userData.interactive) {
      this.onSelectObject(hit.userData, hit);
    }
  }
}

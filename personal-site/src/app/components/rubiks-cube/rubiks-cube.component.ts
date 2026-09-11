import { Component, ElementRef, OnInit, ViewChild, OnDestroy, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import * as THREE from 'three';

@Component({
  selector: 'app-rubiks-cube',
  standalone: true,
  imports: [CommonModule],
  template: `<div #rendererCanvas class="cube-canvas-wrapper"></div>`,
  styles: [`
    :host {
      display: block;
      width: 100%;
      height: 100%;
    }
    .cube-canvas-wrapper {
      width: 100%;
      height: 100%;
      display: flex;
      justify-content: center;
      align-items: center;
      cursor: grab;
      touch-action: none;
    }
    .cube-canvas-wrapper:active {
      cursor: grabbing;
    }
    canvas {
      display: block;
      width: 100% !important;
      height: 100% !important;
    }
  `]
})
export class RubiksCubeComponent implements OnInit, OnDestroy {
  @ViewChild('rendererCanvas', { static: true }) rendererCanvas!: ElementRef<HTMLDivElement>;

  private scene!: THREE.Scene;
  private camera!: THREE.PerspectiveCamera;
  private renderer!: THREE.WebGLRenderer;
  private cubeGroup!: THREE.Group;
  private animationFrameId!: number;

  private isDragging = false;
  private previousMousePosition = { x: 0, y: 0 };

  ngOnInit() {
    this.initThree();
    this.createCube();
    this.animate();
  }

  private initThree() {
  const el = this.rendererCanvas.nativeElement;
  const width = el.clientWidth || 350;
  const height = el.clientHeight || 350;

  this.scene = new THREE.Scene();

  this.camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
  // Pulling camera back makes the 3D model render smaller within the small viewport
  this.camera.position.set(5, 5, 9);
  this.camera.lookAt(0, 0, 0);

  this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  this.renderer.setSize(width, height);
  this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  el.appendChild(this.renderer.domElement);

  const ambientLight = new THREE.AmbientLight(0xffffff, 1.4);
  this.scene.add(ambientLight);

  const directionalLight = new THREE.DirectionalLight(0xffffff, 1.8);
  directionalLight.position.set(10, 20, 15);
  this.scene.add(directionalLight);
}

  private createCube() {
    this.cubeGroup = new THREE.Group();

    const materials = [
      new THREE.MeshStandardMaterial({ color: 0xb71234 }), // Right (Red)
      new THREE.MeshStandardMaterial({ color: 0xff5800 }), // Left (Orange)
      new THREE.MeshStandardMaterial({ color: 0xffffff }), // Top (White)
      new THREE.MeshStandardMaterial({ color: 0xffd500 }), // Bottom (Yellow)
      new THREE.MeshStandardMaterial({ color: 0x009b48 }), // Front (Green)
      new THREE.MeshStandardMaterial({ color: 0x0046ad }), // Back (Blue)
    ];

    const geometry = new THREE.BoxGeometry(0.95, 0.95, 0.95);

    for (let x = -1; x <= 1; x++) {
      for (let y = -1; y <= 1; y++) {
        for (let z = -1; z <= 1; z++) {
          const piece = new THREE.Mesh(geometry, materials);
          piece.position.set(x, y, z);
          this.cubeGroup.add(piece);
        }
      }
    }

    this.scene.add(this.cubeGroup);
  }

  private animate = () => {
    this.animationFrameId = requestAnimationFrame(this.animate);

    if (!this.isDragging) {
      this.cubeGroup.rotation.y += 0.003;
      this.cubeGroup.rotation.x += 0.001;
    }

    this.renderer.render(this.scene, this.camera);
  };

  @HostListener('mousedown', ['$event'])
  onMouseDown(event: MouseEvent) {
    this.isDragging = true;
    this.previousMousePosition = { x: event.clientX, y: event.clientY };
  }

  @HostListener('window:mousemove', ['$event'])
  onMouseMove(event: MouseEvent) {
    if (!this.isDragging) return;

    const deltaX = event.clientX - this.previousMousePosition.x;
    const deltaY = event.clientY - this.previousMousePosition.y;

    this.cubeGroup.rotation.y += deltaX * 0.008;
    this.cubeGroup.rotation.x += deltaY * 0.008;

    this.previousMousePosition = { x: event.clientX, y: event.clientY };
  }

  @HostListener('window:mouseup')
  onMouseUp() {
    this.isDragging = false;
  }

  @HostListener('window:resize')
  onResize() {
    if (!this.rendererCanvas?.nativeElement || !this.renderer) return;
    const width = this.rendererCanvas.nativeElement.clientWidth;
    const height = this.rendererCanvas.nativeElement.clientHeight;
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
  }

  ngOnDestroy() {
    if (this.animationFrameId) {
      cancelAnimationFrame(this.animationFrameId);
    }
    this.renderer.dispose();
  }
}
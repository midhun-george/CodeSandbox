import { Component, Injectable, ViewChild } from '@angular/core';
//import { NgxThreeModule, ThMesh, ThObject3D } from 'ngx-three';
//import * as THREE from 'three';
import { CommonModule } from '@angular/common';

@Component({
selector: 'app-rubiks-cube',
  standalone: true,
  imports: [CommonModule],
  template: `<div #rendererCanvas class="cube-container"></div>`,
  styles: [`
    :host {
      display: block;
      width: 100%;
    }
    .cube-container {
      width: 100%;
      height: 350px;
      overflow: hidden;
      cursor: grab;
      border-radius: 12px;
    }
    .cube-container:active {
      cursor: grabbing;
    }
  `]
})
export class RubiksCubeComponent {
  // Materials for each face color
 
}
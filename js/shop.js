// js/shop.js

class Shop3DManager {
    constructor() {
        this.cards = document.querySelectorAll('.product-card');
        this.viewers = [];
        this.init();
    }

    init() {
        this.cards.forEach(card => {
            const canvas = card.querySelector('.product-canvas');
            const modelPath = card.getAttribute('data-model');
            if (canvas && modelPath) {
                const viewer = new ProductViewer(canvas, modelPath);
                this.viewers.push(viewer);

                // Hover interaction: Stop on hover, resume on leave
                card.addEventListener('mouseenter', () => {
                    viewer.isPaused = true;
                });
                card.addEventListener('mouseleave', () => {
                    viewer.isPaused = false;
                });
            }
        });
    }
}

class ProductViewer {
    constructor(canvas, modelPath) {
        this.canvas = canvas;
        this.modelPath = modelPath;
        this.isPaused = false;

        this.scene = new THREE.Scene();
        this.camera = new THREE.PerspectiveCamera(45, canvas.clientWidth / canvas.clientHeight, 0.1, 100);
        this.camera.position.set(0, 0, 8);

        this.renderer = new THREE.WebGLRenderer({
            canvas: this.canvas,
            alpha: true,
            antialias: true
        });
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        this.renderer.setSize(canvas.clientWidth, canvas.clientHeight);
        this.renderer.outputEncoding = THREE.sRGBEncoding;

        // Optimized lighting for shop cards
        const ambientLight = new THREE.AmbientLight(0xffffff, 0.8);
        this.scene.add(ambientLight);

        const spotLight = new THREE.SpotLight(0xffffff, 1.5);
        spotLight.position.set(5, 5, 5);
        this.scene.add(spotLight);

        this.bottle = null;
        this.loadModel();
        this.animate();

        window.addEventListener('resize', () => this.onResize());
    }

    loadModel() {
        const loader = new THREE.GLTFLoader();
        loader.load(this.modelPath, (gltf) => {
            this.bottle = gltf.scene;
            
            // Center model
            const box = new THREE.Box3().setFromObject(this.bottle);
            const center = box.getCenter(new THREE.Vector3());
            this.bottle.position.sub(center);

            // Scale
            this.bottle.scale.set(4.5, 4.5, 4.5);
            this.scene.add(this.bottle);
        });
    }

    onResize() {
        const width = this.canvas.clientWidth;
        const height = this.canvas.clientHeight;
        this.renderer.setSize(width, height);
        this.camera.aspect = width / height;
        this.camera.updateProjectionMatrix();
    }

    animate() {
        requestAnimationFrame(() => this.animate());

        if (this.bottle && !this.isPaused) {
            this.bottle.rotation.y += 0.01; // Slow 360 loop rotation
        }

        this.renderer.render(this.scene, this.camera);
    }
}

document.addEventListener('DOMContentLoaded', () => {
    // Wait for styles and sections to load properly
    setTimeout(() => {
        new Shop3DManager();
    }, 800);
});

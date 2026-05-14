// js/three-setup.js

class ThreeBackground {
    constructor() {
        this.canvas = document.querySelector('#hero-canvas');
        if (!this.canvas) return;

        this.scene = new THREE.Scene();

        this.camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 1000);
        // Position camera to the right side if desktop, center if mobile
        this.camera.position.set(0, 0, 10);

        this.renderer = new THREE.WebGLRenderer({
            canvas: this.canvas,
            alpha: true,
            antialias: true
        });

        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

        this.mouse = new THREE.Vector2(0, 0);
        this.target = new THREE.Vector2(0, 0);
        this.windowHalf = new THREE.Vector2(window.innerWidth / 2, window.innerHeight / 2);

        this.initLights();
        this.initObjects();
        this.initParticles();
        this.addEventListeners();

        this.clock = new THREE.Clock();
        this.animate();
    }

    initLights() {
        const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
        this.scene.add(ambientLight);

        const dirLight = new THREE.DirectionalLight(0xffffff, 1);
        dirLight.position.set(5, 5, 5);
        dirLight.castShadow = true;
        this.scene.add(dirLight);

        // Neon accent light 1
        const pointLight1 = new THREE.PointLight(0x00ffcc, 2, 20);
        pointLight1.position.set(-3, 2, 2);
        this.scene.add(pointLight1);

        // Neon accent light 2
        const pointLight2 = new THREE.PointLight(0x7000ff, 2, 20);
        pointLight2.position.set(3, -2, 2);
        this.scene.add(pointLight2);
    }

    initObjects() {
        // Create a premium looking abstract shape
        const geometry = new THREE.IcosahedronGeometry(2, 1);

        const material = new THREE.MeshPhysicalMaterial({
            color: 0x111111,
            metalness: 0.9,
            roughness: 0.1,
            clearcoat: 1.0,
            clearcoatRoughness: 0.1,
            wireframe: false,
            flatShading: true
        });

        this.mainObject = new THREE.Mesh(geometry, material);
        this.mainObject.castShadow = true;
        this.mainObject.receiveShadow = true;

        // Position on the right for desktop
        if (window.innerWidth > 768) {
            this.mainObject.position.x = 3;
        }

        this.scene.add(this.mainObject);

        // Add a wireframe cage around it for tech aesthetic
        const wireGeometry = new THREE.IcosahedronGeometry(2.3, 1);
        const wireMaterial = new THREE.MeshBasicMaterial({
            color: 0x00ffcc,
            wireframe: true,
            transparent: true,
            opacity: 0.1
        });

        this.wireObject = new THREE.Mesh(wireGeometry, wireMaterial);
        if (window.innerWidth > 768) {
            this.wireObject.position.x = 3;
        }
        this.scene.add(this.wireObject);
    }

    initParticles() {
        const particlesGeometry = new THREE.BufferGeometry();
        const particlesCount = 500;
        const posArray = new Float32Array(particlesCount * 3);

        for (let i = 0; i < particlesCount * 3; i++) {
            posArray[i] = (Math.random() - 0.5) * 20;
        }

        particlesGeometry.setAttribute('position', new THREE.BufferAttribute(posArray, 3));

        const particlesMaterial = new THREE.PointsMaterial({
            size: 0.02,
            color: 0x00ffcc,
            transparent: true,
            opacity: 0.4,
            blending: THREE.AdditiveBlending
        });

        this.particles = new THREE.Points(particlesGeometry, particlesMaterial);
        this.scene.add(this.particles);
    }

    addEventListeners() {
        window.addEventListener('resize', this.onWindowResize.bind(this));
        document.addEventListener('mousemove', this.onMouseMove.bind(this));
    }

    onWindowResize() {
        this.windowHalf.set(window.innerWidth / 2, window.innerHeight / 2);
        this.camera.aspect = window.innerWidth / window.innerHeight;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(window.innerWidth, window.innerHeight);

        if (window.innerWidth > 768) {
            this.mainObject.position.x = 3;
            this.wireObject.position.x = 3;
        } else {
            this.mainObject.position.x = 0;
            this.wireObject.position.x = 0;
        }
    }

    onMouseMove(event) {
        this.mouse.x = (event.clientX - this.windowHalf.x);
        this.mouse.y = (event.clientY - this.windowHalf.y);
    }

    animate() {
        requestAnimationFrame(this.animate.bind(this));

        const elapsedTime = this.clock.getElapsedTime();

        // Smooth mouse follow interpolation
        this.target.x = this.mouse.x * 0.001;
        this.target.y = this.mouse.y * 0.001;

        // Rotate object based on time and mouse
        if (this.mainObject) {
            this.mainObject.rotation.y += 0.005;
            this.mainObject.rotation.x += 0.002;

            // Mouse interaction
            this.mainObject.rotation.y += 0.05 * (this.target.x - this.mainObject.rotation.y);
            this.mainObject.rotation.x += 0.05 * (this.target.y - this.mainObject.rotation.x);

            // Floating
            this.mainObject.position.y = Math.sin(elapsedTime * 0.5) * 0.2;
        }

        if (this.wireObject) {
            this.wireObject.rotation.y -= 0.002;
            this.wireObject.rotation.x -= 0.001;

            this.wireObject.rotation.y += 0.05 * (this.target.x - this.wireObject.rotation.y);
            this.wireObject.rotation.x += 0.05 * (this.target.y - this.wireObject.rotation.x);

            this.wireObject.position.y = Math.sin(elapsedTime * 0.5) * 0.2;
        }

        // Animate particles
        if (this.particles) {
            this.particles.rotation.y = elapsedTime * 0.05;
            this.particles.rotation.x = elapsedTime * 0.02;
        }

        this.renderer.render(this.scene, this.camera);
    }
}

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.threeBg = new ThreeBackground();
});

// js/three-bottle.js

class ThreeBottleApp {
    constructor() {
        this.canvas = document.querySelector('#hero-canvas');
        if (!this.canvas) return;

        this.scene = new THREE.Scene();

        this.camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 100);
        this.camera.position.set(0, 0, 10);

        this.renderer = new THREE.WebGLRenderer({
            canvas: this.canvas,
            alpha: true,
            antialias: true
        });
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

        // Ensure GLTF original colors are preserved properly
        this.renderer.outputEncoding = THREE.sRGBEncoding;
        this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
        this.renderer.toneMappingExposure = 1.2;

        // Add Environment Map for Realistic Metallic Reflections
        const pmremGenerator = new THREE.PMREMGenerator(this.renderer);
        pmremGenerator.compileEquirectangularShader();
        this.scene.environment = pmremGenerator.fromScene(new THREE.RoomEnvironment()).texture;

        // Cinematic Lighting
        const ambientLight = new THREE.AmbientLight(0xffffff, 0.2);
        this.scene.add(ambientLight);

        const rightRimLight = new THREE.PointLight(0xffffff, 80, 20); // White
        rightRimLight.position.set(4, 0, -1);
        this.scene.add(rightRimLight);

        const leftRimLight = new THREE.PointLight(0xffffff, 80, 20); // White
        leftRimLight.position.set(-4, 0, -1);
        this.scene.add(leftRimLight);

        const frontFillLight = new THREE.DirectionalLight(0xffffff, 0.4);
        frontFillLight.position.set(0, 0, 10);
        this.scene.add(frontFillLight);

        this.bottleGroups = [];
        this.clock = new THREE.Clock();

        // Float parameters
        this.floatSpeed = 1;
        this.floatDistance = 0.15;

        this.init();
    }

    init() {
        const loader = new THREE.GLTFLoader();
        const models = [
            'assets/model.glb/bot1.glb',
            'assets/model.glb/bot2.glb',
            'assets/model.glb/bot3.glb',
            'assets/model.glb/bot4.glb'
        ];

        let loadedCount = 0;
        models.forEach((path, index) => {
            loader.load(path, (gltf) => {
                const bottle = gltf.scene;

                const box = new THREE.Box3().setFromObject(bottle);
                const center = box.getCenter(new THREE.Vector3());
                bottle.position.sub(center);

                const group = new THREE.Group();
                group.add(bottle);
                group.visible = false;
                this.scene.add(group);
                this.bottleGroups[index] = group;
                group.userData.innerBottle = bottle;

                // Color modifications
                if (index === 0) {
                    bottle.traverse((child) => {
                        if (child.isMesh && child.material) {
                            child.material.color.setHex(0xe0e0e0); // Silver HD
                            child.material.metalness = 1.0;
                            child.material.roughness = 0.1;
                            child.material.envMapIntensity = 1.5;
                        }
                    });
                }
                if (index === 1) {
                    bottle.traverse((child) => {
                        if (child.isMesh && child.material) {
                            child.material.color.setHex(0xffffff); // Light
                            child.material.metalness = 0.7;
                            child.material.roughness = 0.3;
                        }
                    });
                }

                loadedCount++;
                if (loadedCount === models.length) {
                    this.setupScrollAnimation();
                }
            }, undefined, (error) => {
                console.error(`Error loading model ${path}:`, error);
            });
        });

        window.addEventListener('resize', this.onWindowResize.bind(this));
        this.animate();
    }

    setupScrollAnimation() {
        if (this.bottleGroups.length < 4) return;

        const b1 = this.bottleGroups[0];
        const b2 = this.bottleGroups[1];
        const b3 = this.bottleGroups[2];
        const b4 = this.bottleGroups[3];

        let mm = gsap.matchMedia();

        mm.add({
            isDesktop: "(min-width: 769px)",
            isMobile: "(max-width: 768px)"
        }, (context) => {
            let { isDesktop, isMobile } = context.conditions;

            // Initial states
            gsap.set(b1, { visible: true });
            gsap.set(b1.position, { x: 0, y: isMobile ? -0.8 : -0.2, z: 0 });
            gsap.set(b1.rotation, { x: 0.1, y: 10.9, z: 0 });
            gsap.set(b1.scale, { x: isMobile ? 2.8 : 3.8, y: isMobile ? 2.8 : 3.8, z: isMobile ? 2.8 : 3.8 });

            gsap.set([b2, b3, b4], { visible: false });
            gsap.set([b2.position, b3.position, b4.position], { x: 0, y: isMobile ? -0.5 : 0 });



            // Initially hide all except b1
            [b1, b2, b3, b4].forEach(m => m.visible = false);
            b1.visible = true;

            const tl = gsap.timeline({
                scrollTrigger: {
                    trigger: "#smooth-content",
                    start: "top top",
                    end: "bottom bottom",
                    scrub: 1.2,
                }
            });

            // SECTION 1 -> 2
            tl.to(b1.position, {
                x: isMobile ? 0 : 4.8,
                y: isMobile ? -3.0 : -0.5,
                ease: "power2.inOut"
            }, 0)
                .to(b1.rotation, {
                    y: 10.45 + Math.PI * 2,
                    ease: "power2.inOut"
                }, 0)
                .to(b1.scale, {
                    x: isMobile ? 3.5 : 4.8,
                    y: isMobile ? 3.5 : 4.8,
                    z: isMobile ? 3.5 : 4.8,
                    ease: "power2.inOut"
                }, 0);

            // SECTION 2 -> 3: Smooth Swap b1 to b2
            tl.to(b1.position, { x: 0, y: isMobile ? -0.5 : 0, ease: "power2.inOut" }, 1)
                .to(b1.rotation, { y: 10.45 + Math.PI * 4, ease: "power2.inOut" }, 1)
                .to(b1.scale, { x: 0, y: 0, z: 0, duration: 0.3, ease: "power2.in" }, 1.1)
                .set(b1, { visible: false }, 1.4)
                .set(b2, { visible: true }, 1.4)
                .fromTo(b2.scale, 
                    { x: 0, y: 0, z: 0 }, 
                    { x: isMobile ? 3.5 : 5.0, y: isMobile ? 3.5 : 5.0, z: isMobile ? 3.5 : 5.0, duration: 0.3, ease: "power2.out" }, 1.4)
                .set(b2.rotation, { y: 10.45 + Math.PI * 4 }, 1.4)
                .to(b2.rotation, {
                    y: 10.45 + Math.PI * 6,
                    ease: "power2.inOut"
                }, 1.5);

            // SECTION 3 -> 4: Smooth Swap b2 to b3
            tl.to(b2.rotation, { y: 10.45 + Math.PI * 8, ease: "power2.inOut" }, 2)
                .to(b2.scale, { x: 0, y: 0, z: 0, duration: 0.3, ease: "power2.in" }, 2.1)
                .set(b2, { visible: false }, 2.4)
                .set(b3, { visible: true }, 2.4)
                .fromTo(b3.scale, 
                    { x: 0, y: 0, z: 0 }, 
                    { x: isMobile ? 3.5 : 5.5, y: isMobile ? 3.5 : 5.5, z: isMobile ? 3.5 : 5.5, duration: 0.3, ease: "power2.out" }, 2.4)
                .set(b3.rotation, { y: 10.45 + Math.PI * 8 }, 2.4)
                .to(b3.rotation, {
                    y: 10.45 + Math.PI * 10,
                    ease: "power2.inOut"
                }, 2.5);

            // SECTION 4 -> 5: Smooth Swap b3 to b4
            tl.to(b3.rotation, { y: 10.45 + Math.PI * 12, ease: "power2.inOut" }, 3)
                .to(b3.scale, { x: 0, y: 0, z: 0, duration: 0.3, ease: "power2.in" }, 3.1)
                .set(b3, { visible: false }, 3.4)
                .set(b4, { visible: true }, 3.4)
                .fromTo(b4.scale, 
                    { x: 0, y: 0, z: 0 }, 
                    { x: isMobile ? 3.5 : 5.5, y: isMobile ? 3.5 : 5.5, z: isMobile ? 3.5 : 5.5, duration: 0.3, ease: "power2.out" }, 3.4)
                .set(b4.rotation, { y: 10.45 + Math.PI * 12 }, 3.4)
                .to(b4.rotation, {
                    y: 10.45 + Math.PI * 14,
                    ease: "power2.inOut"
                }, 3.5);

            // FOOTER: Remove Model 4
            tl.to(b4.scale, {
                x: 0, y: 0, z: 0,
                duration: 0.3,
                ease: "power2.in"
            }, 4.7);
            tl.set(b4, { visible: false }, 5.0);

            return () => { };
        });
    }

    onWindowResize() {
        this.camera.aspect = window.innerWidth / window.innerHeight;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(window.innerWidth, window.innerHeight);
    }

    animate() {
        requestAnimationFrame(this.animate.bind(this));
        const time = this.clock.getElapsedTime();
        this.bottleGroups.forEach(group => {
            if (group && group.visible && group.userData.innerBottle) {
                const inner = group.userData.innerBottle;
                inner.position.y = Math.sin(time * this.floatSpeed) * this.floatDistance;
                inner.rotation.y = Math.sin(time * 0.5) * 0.05;
            }
        });
        this.renderer.render(this.scene, this.camera);
    }
}

document.addEventListener('DOMContentLoaded', () => {
    setTimeout(() => {
        new ThreeBottleApp();
    }, 100);
});

// Tanmay Patel - Computer Graphics - Babylon.js project

var canvas = document.getElementById("renderCanvas");
var engine = new BABYLON.Engine(canvas, true);

var createScene = function () {
    const scene = new BABYLON.Scene(engine);
    scene.clearColor = new BABYLON.Color4(0.75, 0.85, 0.95, 1);

    // Camera and lighting
    const camera = new BABYLON.ArcRotateCamera("Camera", -Math.PI / 2,
        1.0, 34, new BABYLON.Vector3(0, 3, 0), scene);
    camera.attachControl(canvas, true);

    const light = new BABYLON.HemisphericLight("light",
        new BABYLON.Vector3(0, 1, 0), scene);
    light.intensity = 0.9;

    // Environment lighting for the imported GLB models
    scene.createDefaultEnvironment({
        createGround: false,
        createSkybox: false,
        environmentIntensity: 1.0
    });

    // Give a shape a color
    function setColor(mesh, r, g, b) {
        const material = new BABYLON.StandardMaterial(mesh.name + "Mat", scene);
        material.diffuseColor = new BABYLON.Color3(r, g, b);
        mesh.material = material;
    }

    // Ground
    const ground = BABYLON.MeshBuilder.CreateGround("ground",
        { width: 32, height: 25 }, scene);
    setColor(ground, 0.48, 0.65, 0.45);

    // Stack three boxes. Each box is positioned at its center.
    const box2 = BABYLON.Mesh.CreateBox("box2", 6, scene);
    box2.position.set(0, 3, 0);
    setColor(box2, 0.1, 0.3, 0.9);

    const box = BABYLON.Mesh.CreateBox("box", 4, scene);
    box.position.set(0, 8, 0);
    setColor(box, 0.9, 0.15, 0.15);

    const box3 = BABYLON.Mesh.CreateBox("box3", 2, scene);
    box3.position.set(0, 11, 0);
    setColor(box3, 1, 0.8, 0.1);

    // Additional shapes
    const sphere = BABYLON.MeshBuilder.CreateSphere("sphere",
        { diameter: 3 }, scene);
    sphere.position.set(-5, 1.5, -6);
    setColor(sphere, 0.6, 0.2, 0.8);

    const cylinder = BABYLON.MeshBuilder.CreateCylinder("cylinder",
        { height: 4, diameter: 2.5 }, scene);
    cylinder.position.set(0, 2, -7);
    setColor(cylinder, 0.1, 0.7, 0.8);

    const cone = BABYLON.MeshBuilder.CreateCylinder("cone",
        { height: 4, diameterTop: 0, diameterBottom: 3 }, scene);
    cone.position.set(5, 2, -6);
    setColor(cone, 1, 0.45, 0.1);

    // Import the heart from the professor's starter files
    BABYLON.SceneLoader.ImportMesh("", "./", "HeartFinalized.glb", scene,
        function (meshes) {
            const heart = meshes[0];
            heart.position.set(-9, 3.4, 1);
            heart.scaling.setAll(2);
            console.log("Heart loaded!");
        });

    // Import two additional GLB models
    BABYLON.SceneLoader.ImportMesh("", "./", "Tree.glb", scene,
        function (meshes) {
            meshes[0].position.set(9, 0, 1);
            console.log("Tree loaded!");
        });

    BABYLON.SceneLoader.ImportMesh("", "./", "Rocket.glb", scene,
        function (meshes) {
            meshes[0].position.set(9, 0, -6);
            console.log("Rocket loaded!");
        });

    // Optional WebXR support, adapted from the Baby_Boxes example.
    // The normal scene still runs if the device does not support VR.
    scene.createDefaultXRExperienceAsync({ floorMeshes: [ground] })
        .then(function (xrHelper) {
            let grabbedMesh = null;
            xrHelper.input.onControllerAddedObservable.add(function (controller) {
                controller.onMotionControllerInitObservable.add(function (mc) {
                    if (mc.handedness === "left") {
                        const trigger = mc.getComponent("xr-standard-trigger");
                        if (!trigger) return;
                        trigger.onButtonStateChangedObservable.add(function () {
                            if (trigger.changes.pressed) {
                                if (trigger.pressed) {
                                    const mesh = xrHelper.pointerSelection.getMeshUnderPointer(controller.uniqueId);
                                    if (mesh === box || mesh === box2 || mesh === box3 ||
                                        mesh === sphere || mesh === cylinder || mesh === cone) {
                                        grabbedMesh = mesh;
                                        grabbedMesh.setParent(mc.rootMesh);
                                    }
                                } else if (grabbedMesh) {
                                    grabbedMesh.setParent(null);
                                    grabbedMesh = null;
                                }
                            }
                        });
                    }
                });
            });
        }).catch(function () {
            console.log("WebXR is not available on this device.");
        });

    return scene;
};

var scene = createScene();

// Render the scene continuously
engine.runRenderLoop(function () {
    scene.render();
});

window.addEventListener("resize", function () {
    engine.resize();
});

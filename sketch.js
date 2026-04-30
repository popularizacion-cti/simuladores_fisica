let angulo = 30;
let masaColgante = 100;
let masaCarrito = 200;
let posCarrito = 180;
let posCarritoInicial = 180;
let mu = 0.10; // Coeficiente de rozamiento
let conRozamiento = false;
let g = 10;
let sliderAngulo, sliderMasa, sliderMasaCarrito, sliderMu, checkRozamiento;

function setup() {
    let canvas = createCanvas(1220, 600);
    canvas.parent('canvas-holder');
    
    sliderAngulo = select('#sld-angulo');
    sliderMasa = select('#sld-masa');
    sliderMasaCarrito = select('#sld-masa-carrito');
    sliderMu = select('#sld-mu');
    checkRozamiento = select('#chk-rozamiento');

    sliderAngulo.input((e) => { angulo = float(e.target.value); select('#txt-angulo').html(angulo); });
    sliderMasaCarrito.input((e) => { masaCarrito = float(e.target.value); select('#txt-masa-carrito').html(masaCarrito); });
    sliderMasa.input((e) => { masaColgante = float(e.target.value); select('#txt-masa').html(masaColgante); });
    sliderMu.input((e) => { mu = float(e.target.value); select('#txt-mu').html(mu.toFixed(2)); });
    
    checkRozamiento.changed(() => {
        conRozamiento = checkRozamiento.checked();
        select('#box-mu').style('display', conRozamiento ? 'block' : 'none');
    });

    select('#btn-reset').mousePressed(() => {
        posCarrito = 180; angulo = 30; masaColgante = 100; masaCarrito = 200; mu = 0.10;
        sliderAngulo.value(30); sliderMasa.value(100); sliderMasaCarrito.value(200); sliderMu.value(0.10);
        checkRozamiento.checked(false); conRozamiento = false;
        select('#box-mu').style('display', 'none');
        select('#txt-angulo').html(30); select('#txt-masa').html(100); select('#txt-masa-carrito').html(200);
    });
}

function draw() {
    background(255);
    let rad = radians(angulo);
    
    // Masas en kilogramos para Newton
    let m1 = masaCarrito / 1000;
    let m2 = masaColgante / 1000;
    
    let pesoCarritoN = m1 * g;
    let px = pesoCarritoN * sin(rad);
    let py = pesoCarritoN * cos(rad);
    let pesoPesasN = m2 * g;
    
    // CÁLCULO DE DINÁMICA ACOPLADA
    let fr = 0;
    let fuerzaMotorSinRoz = pesoPesasN - px;
    
    if (conRozamiento) {
        let fRozMax = mu * py;
        if (abs(fuerzaMotorSinRoz) < fRozMax) {
            fr = -fuerzaMotorSinRoz; 
        } else {
            fr = fRozMax * (fuerzaMotorSinRoz > 0 ? -1 : 1);
        }
    }
    
    let fuerzaResultanteSistema = fuerzaMotorSinRoz + fr;
    let aceleracion = fuerzaResultanteSistema / (m1 + m2);
    
    // La Tensión real se deriva de: m2*g - T = m2*a
    let tensionRealN = m2 * (g - aceleracion);
    let fuerzaResultanteCarrito = tensionRealN - px + fr;
    actualizarInterfaz(pesoCarritoN, px, tensionRealN, fuerzaResultanteCarrito, fr);

    // DIBUJO
    translate(220, 430);
    stroke(220); line(-60, 0, 500, 0);

    noFill(); stroke(127, 140, 141); arc(0, 0, 100, 100, -rad, 0);
    fill(127, 140, 141); noStroke(); text(angulo + "°", 60, -15);

    push();
    rotate(-rad);
    stroke(44, 62, 80); strokeWeight(5); line(0, 0, 450, 0);
    translate(450, 1); fill(189, 195, 199); stroke(44, 62, 80); strokeWeight(2); circle(0, 0, 55);
    fill(44, 62, 80); circle(0, 0, 20);
    pop();

    push();
    rotate(-rad);
    stroke(120); strokeWeight(1.2); line(posCarrito + 55, -27, 450, -27); 
    drawCarrito(posCarrito, -15, px, py, pesoCarritoN, tensionRealN, fr);
    pop();

    push();
    let xPoleaReal = 450 * cos(rad) + 100;
    let yPoleaReal = 380 - 450 * sin(rad);
    stroke(120);
    let xCuerdaVertical = xPoleaReal - 72;
    let ySalidaCuerda = yPoleaReal - 386;
    let yBasePesas = (yPoleaReal - 190) + (posCarrito - posCarritoInicial);
    line(xCuerdaVertical, ySalidaCuerda, xCuerdaVertical, yBasePesas);

    let esc = 55; 
    // Peso Pesas (Siempre m2 * g)
    push();
    translate(xCuerdaVertical, yBasePesas + 7);
    rotate(HALF_PI);
    dibujarFlecha(0, 0, pesoPesasN * esc, "P: " + pesoPesasN.toFixed(2) + " N", color(218, 165, 32), false, 15, -15);
    pop();
    // Tensión (Calculada dinámicamente)
    push();
    translate(xCuerdaVertical, yBasePesas); 
    rotate(HALF_PI);
    dibujarFlecha(0, 0, -tensionRealN * esc, "T: " + tensionRealN.toFixed(2) + " N", color(231, 76, 60), false, 15, -15);
    pop();

    fill(50); rect(xCuerdaVertical - 14.5, yBasePesas, 30, 7);
    fill(149, 165, 166);
    for(let i=0; i < masaColgante; i += 50) rect(xCuerdaVertical - 10, yBasePesas - (i/10) - 8, 20, 8, 2);
    pop();

    if (abs(fuerzaResultanteSistema) > 0.01) posCarrito += fuerzaResultanteSistema * 4;
    posCarrito = constrain(posCarrito, 0, 364);
}

function drawCarrito(x, y, fPx, fPy, fP, fT, fRoz) {
    fill(52, 152, 219); stroke(41, 128, 185); strokeWeight(2);
    rect(x, y - 20, 60, 25, 4);
    fill(0); circle(x + 15, y + 5, 14); circle(x + 45, y + 5, 14);
    fill(149, 165, 166);
    for(let i=0; i < masaCarrito; i += 50) rect(x + 10, (y - 20) - (i/10) - 8, 40, 8, 2);
    
    let esc = 55;
    dibujarFlecha(x + 60, y - 12, fT * esc, "T: " + fT.toFixed(2) + " N", color(231, 76, 60), false, 18, -10);
    dibujarFlecha(x, y - 12, -fPx * esc, "Px: " + fPx.toFixed(2) + " N", color(39, 174, 96), true, 20, -10);

    if (abs(fRoz) > 0.01) {
        dibujarFlecha(x -50, y - 50, fRoz * esc, "Fr: " + abs(fRoz).toFixed(2) + " N", color(142, 68, 173), false, 20, -10);
    }

    push(); translate(x, y - 12); rotate(HALF_PI);
    dibujarFlecha(0, 0, fPy * esc, "Py: " + fPy.toFixed(2) + " N", color(39, 174, 96), true, 40, -10);
    pop();

    push(); translate(x, y - 12); rotate(radians(angulo) + HALF_PI);
    dibujarFlecha(0, 0, fP * esc, "P: " + fP.toFixed(2) + " N", color(39, 174, 96), false, 45, -10);
    pop();
}

function dibujarFlecha(x, y, len, etiqueta, col, punteada = false, sepX = 20, sepY = -10) {
    if (abs(len) < 2) return;
    stroke(col); strokeWeight(3);
    if (punteada) {
        let paso = 5, dist = 0, dir = len > 0 ? 1 : -1;
        while (dist < abs(len)) {
            line(x + dist * dir, y, x + min(dist + paso, abs(len)) * dir, y);
            dist += paso * 2;
        }
    } else line(x, y, x + len, y);

    // Punta de la flecha
    push(); translate(x + len, y); fill(col); noStroke();
    let d = len > 0 ? 1 : -1; triangle(0, 0, -10 * d, -6, -10 * d, 6); pop();

    fill(col); noStroke(); textSize(12);
    textAlign(len > 0 ? LEFT : RIGHT);
    text(etiqueta, x + (len > 0 ? sepX : -sepX), y + sepY);
}

function actualizarInterfaz(p, px, t, res, froz) {
    select('#val-peso').html(p.toFixed(2) + " N");
    select('#val-caida').html(px.toFixed(2) + " N");
    select('#val-tension').html(t.toFixed(2) + " N");
    select('#val-py').html(res.toFixed(2) + " N");
    
    let filaRoz = select('#row-froz');
    if (filaRoz) {
        if (conRozamiento) {
            filaRoz.style('display', 'flex');
            select('#val-froz').html(abs(froz).toFixed(2) + " N");
        } else {
            filaRoz.style('display', 'none');
        }
    }

    let tag = select('#status-tag');
    if (abs(res) < 0.05) { 
        tag.html("EQUILIBRIO ESTÁTICO"); 
        tag.class("status equilibrium"); 
    } else { 
        tag.html("MOVIMIENTO ACELERADO (MRUV)"); 
        tag.class("status moving"); 
    }
}

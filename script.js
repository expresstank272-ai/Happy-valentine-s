// --- LOGIKA VEKTOR ---
function Vector(x, y) {
    this.x = x; this.y = y;
}
Vector.prototype = {
    rotate: function (theta) {
        var x = this.x; var y = this.y;
        this.x = Math.cos(theta) * x - Math.sin(theta) * y;
        this.y = Math.sin(theta) * x + Math.cos(theta) * y;
        return this;
    },
    mult: function (f) { this.x *= f; this.y *= f; return this; },
    clone: function () { return new Vector(this.x, this.y); }
};

// --- LOGIKA KELOPAK BUNGA (PETAL) ---
function Petal(stretchA, stretchB, startAngle, angle, growFactor, bloom) {
    this.stretchA = stretchA; this.stretchB = stretchB; 
    this.startAngle = startAngle; this.angle = angle; 
    this.bloom = bloom; this.growFactor = growFactor;
    this.r = 1; this.isfinished = false;
}
Petal.prototype = {
    draw: function () {
        var ctx = this.bloom.garden.ctx;
        var v1 = new Vector(0, this.r).rotate(this.startAngle);
        var v2 = v1.clone().rotate(this.angle);
        var v3 = v1.clone().mult(this.stretchA);
        var v4 = v2.clone().mult(this.stretchB);
        ctx.strokeStyle = this.bloom.c;
        ctx.beginPath();
        ctx.moveTo(v1.x, v1.y);
        ctx.bezierCurveTo(v3.x, v3.y, v4.x, v4.y, v2.x, v2.y);
        ctx.stroke();
    },
    render: function () {
        if (this.r <= this.bloom.r) {
            this.r += this.growFactor;
            this.draw();
        } else { this.isfinished = true; }
    }
};

// --- LOGIKA MEKAR (BLOOM) ---
function Bloom(p, r, c, pc, garden) {
    this.p = p; this.r = r; this.c = c; this.pc = pc; this.garden = garden; 
    this.petals = [];
    this.init();
}
Bloom.prototype = {
    draw: function () {
        var isfinished = true;
        this.garden.ctx.save();
        this.garden.ctx.translate(this.p.x, this.p.y);
        for (var i = 0; i < this.petals.length; i++) {
            this.petals[i].render();
            if (!this.petals[i].isfinished) isfinished = false;
        }
        this.garden.ctx.restore();
        if (isfinished) this.garden.removeBloom(this);
    },
    init: function () {
        var angle = 360 / this.pc;
        var startAngle = Math.random() * 360;
        for (var i = 0; i < this.pc; i++) {
            this.petals.push(new Petal(Math.random() * 1.5 + 1, Math.random() * 1.5 + 1, startAngle + i * angle, angle, Math.random() * 0.5 + 0.5, this));
        }
    }
};

// --- LOGIKA TAMAN (GARDEN) ---
function Garden(ctx, canvas) {
    this.blooms = []; this.ctx = ctx; this.canvas = canvas;
}
Garden.prototype = {
    render: function () {
        for (var i = 0; i < this.blooms.length; i++) this.blooms[i].draw();
    },
    addBloom: function (b) { this.blooms.push(b); },
    removeBloom: function (b) {
        var index = this.blooms.indexOf(b);
        if (index !== -1) this.blooms.splice(index, 1);
    },
    createRandomBloom: function (x, y) {
        var colors = ["#ffc0cb", "#ff69b4", "#ff1493", "#db7093"]; // Nuansa Pink
        var color = colors[Math.floor(Math.random() * colors.length)];
        this.addBloom(new Bloom(new Vector(x, y), 20, color, 10, this));
    }
};

// --- TIMER & INISIALISASI ---
var together = new Date();
// SESUAIKAN TANGGAL DI SINI: (Tahun, Bulan-1, Tanggal)
together.setFullYear(2023, 1, 14); 
together.setHours(0); together.setMinutes(0); together.setSeconds(0);

function timeElapse(date) {
    var current = new Date();
    var seconds = (Date.parse(current) - Date.parse(date)) / 1000;
    var days = Math.floor(seconds / (3600 * 24));
    seconds %= 3600 * 24;
    var hours = Math.floor(seconds / 3600);
    seconds %= 3600;
    var minutes = Math.floor(seconds / 60);
    seconds %= 60;
    
    var result = days + " hari " + hours + " jam " + minutes + " menit " + Math.floor(seconds) + " detik";
    document.getElementById("elapseClock").innerHTML = result;
}

window.onload = function() {
    var canvas = document.getElementById('garden');
    var ctx = canvas.getContext('2d');
    canvas.width = 670; canvas.height = 625;
    var garden = new Garden(ctx, canvas);

    setInterval(function () {
        garden.render();
    }, 10);

    // Membuat bunga secara acak di layar
    setInterval(function() {
        var x = Math.random() * canvas.width;
        var y = Math.random() * canvas.height;
        garden.createRandomBloom(x, y);
    }, 400);

    setInterval(function() {
        timeElapse(together);
    }, 1000);
};

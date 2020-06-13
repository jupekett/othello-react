/** @format */
// Tiedostoni on formatoitu Prettier-lisäosalla, eli aivan kaikki
// asetteluratkaisut eivät ole optimaalisia ennen kuin opin konffaamaan sitä.

/* global React */
/* global ReactDOM */
'use strict';

/**
 * Bonustehtävän vaatimukset:
 * % Kaksi pelaajaa: musta ja valkoinen (musta aloittaa == pelaaja 1)
 * - Asetukset
 *    % Pelaajien nimet
 *    % Pelilaudan koko sliderilla
 *    % Laudan koko välillä 4x4 - 16x16
 *    % Molemmille pelaajille annettava nimi
 *    % Nimi ei saa olla pelkkää whitespacea (oma)
 *    % Pelaajien nimien oltava erit (oma)
 *    % Asetukset eivät saa näkyä pelin aikana.
 *    % ulkoasu kuntoon
 * - Pelinäkymä
 *    % Pelaajien nimet laudan vieressä
 *    % Nimien yhteydessä pelaajan laudalla olevien nappuloiden lukumäärä.
 *    % Pelinappulat siirretään laudalle drag & dropilla
 *    % Sallitut siirtoruudut korostetaan laudalla
 *    % Nappulan pudotus on sallittua vain sääntöjen mukaisiin ruutuihin.
 *    % Sääntöjen oltava wikipedian sivun mukaiset https://fi.wikipedia.org/wiki/Othello_(lautapeli)
 *        % Jos ei sallittuja siirtoja, niin peli ei lopu heti vaan vuoro jää väliin.
 *          Vasta kun kumpikaan ei voi tehdä siirtoja niin loppuu täysin (tai lauta täynnä).
 *        % Jos peli päättyy ennen kuin lauta täyttyy, niin voittavan pelaajan
 *          pisteet "täytetään" aivan kuin laudalla olisi 64 nappulaa.
 *    % Pelin päätyttyä voittajan nimi ja nappuloiden määrä korostetaan.
 *    % oma: Sallitun ruudun päälle raahattaessa korostetaan vallattavat nappulat.
 *           Kun poistutaan ruudun päältä niin poistetaan korostus.
 *    - oma: Kun peli päättyy niin kaksi nappulaa: asetuksiin, tai uusi peli.
 * - Tyyli
 *    % Pelilaudan on hyödynnettävä koko selainikkunan vapaa tila,
 *      mutta säilytettävä pelialueen suhteet järkevinä!
 *    - Sovelluksen oltava responsiivinen: toimittava myös kännykällä.
 *        % ulkoasu
 *        - HUOM!! HTML5 Drag-n-drop ei toimi mobiili-Chromella!
 *          Pitäisi lisäksi antaa tuki touch-komennoille, mutta alkaa tuntua
 *          jo liian suurelta hommalta tähän pistemäärään nähden.
 */
class App extends React.Component {
  constructor(props) {
    super(props);

    this.state = {
      nakyma: 'peli',
      nimi1: 'Asko',
      nimi2: 'Annastiinaliisariinamiina',
      laudanKoko: 6, // ruutua per laudan sivu
      ruudunKoko: 0, // pikseliä, asetetaan mounttaamisen jälkeen
      ikkunanLeveys: 0, // pikseliä, asetetaan mounttaamisen jälkeen
    };

    this.kasitteleClickAsetuksiin = this.kasitteleClickAsetuksiin.bind(this);
    this.kasitteleNimenBlur = this.kasitteleNimenBlur.bind(this);
    this.kasitteleLomakeChange = this.kasitteleLomakeChange.bind(this);
    this.kasitteleResize = this.kasitteleResize.bind(this);
    this.kasitteleSubmit = this.kasitteleSubmit.bind(this);
  }

  componentDidMount() {
    this.kasitteleResize();
    window.addEventListener('resize', this.kasitteleResize);
  }

  componentWillUnMount() {
    window.removeEventListener('resize', this.kasitteleResize);
  }

  annaRuudunKoko() {
    const ikkunanLeveys = this.annaIkkunanLeveys();
    const ikkunanKorkeus = this.annaIkkunanKorkeus();

    // Käytettävän korkeuden arvot on hardkoodattu, koska en keksinyt tapaa
    // päästä käsiksi lapsikomponentissa olevan div-elementin dimensioihin.
    const onPieniNaytto = ikkunanLeveys <= 600;
    const minimikorkeus = onPieniNaytto ? 150 : 220;
    const kaytettavaKorkeus = ikkunanKorkeus - minimikorkeus;
    const maksimiKorkeus =
      kaytettavaKorkeus < minimikorkeus ? minimikorkeus : kaytettavaKorkeus;

    let laudanLeveys =
      ikkunanLeveys < maksimiKorkeus ? ikkunanLeveys : maksimiKorkeus;
    const ruudunKoko = laudanLeveys / this.state.laudanKoko;

    return Math.floor(ruudunKoko);
  }

  annaIkkunanLeveys() {
    return (
      window.innerWidth ||
      document.documentElement.clientWidth ||
      document.body.clientWidth
    );
  }

  annaIkkunanKorkeus() {
    return (
      window.innerHeight ||
      document.documentElement.clientHeight ||
      document.body.clientHeight
    );
  }

  kasitteleClickAsetuksiin(event) {
    this.setState({ nakyma: 'asetukset' });
  }

  kasitteleNimenBlur(event) {
    const input = event.target;

    if (input.value.trim() === '') {
      input.setCustomValidity('Nimi ei voi olla tyhjä.');
      input.reportValidity();
    } else if (this.state.nimi1.trim() === this.state.nimi2.trim()) {
      input.setCustomValidity('Pelaajien nimien ei kannata olla samat.');
      input.reportValidity();
    }
  }

  kasitteleLomakeChange(event) {
    const input = event.target;
    const sanitointiRegex = /[`"'\[\]\\\/]/;
    input.setCustomValidity('');

    switch (input.type) {
      case 'range': {
        this.setState({ laudanKoko: +input.value });
        break;
      }
      case 'text': {
        if (sanitointiRegex.test(input.value)) {
          input.setCustomValidity('Jotkin erikoismerkit eivät ole sallittuja.');
          input.reportValidity();
        } else {
          this.setState({ [input.id]: input.value });
        }
      }
    }
  }

  kasitteleResize() {
    const ruudunKoko = this.annaRuudunKoko();
    const ikkunanLeveys = this.annaIkkunanLeveys();
    this.setState({
      ruudunKoko: ruudunKoko,
      ikkunanLeveys: ikkunanLeveys,
    });
  }

  kasitteleSubmit(event) {
    event.preventDefault();
    const ruudunKoko = this.annaRuudunKoko();
    this.setState({
      nakyma: 'peli',
      nimi1: this.state.nimi1.trim(),
      nimi2: this.state.nimi2.trim(),
      ruudunKoko: ruudunKoko,
    });
  }

  render() {
    /* jshint ignore:start */
    const nakyma =
      this.state.nakyma === 'asetukset' ? (
        <Asetukset
          nimi1={this.state.nimi1}
          nimi2={this.state.nimi2}
          laudanKoko={this.state.laudanKoko}
          onBlur={this.kasitteleNimenBlur}
          onChange={this.kasitteleLomakeChange}
          onSubmit={this.kasitteleSubmit}
        />
      ) : (
        <Peli
          nimi1={this.state.nimi1}
          nimi2={this.state.nimi2}
          laudanKoko={this.state.laudanKoko}
          ruudunKoko={this.state.ruudunKoko}
          ikkunanLeveys={this.state.ikkunanLeveys}
        />
      );

    return (
      <div id="div-sivu">
        <Otsikkorivi
          nakyma={this.state.nakyma}
          onClick={this.kasitteleClickAsetuksiin}
        />
        {nakyma}
      </div>
    );
    /* jshint ignore:end */
  }
}

class Otsikkorivi extends React.Component {
  constructor(props) {
    super(props);

    this.kasitteleClick = this.kasitteleClick.bind(this);
  }

  kasitteleClick(event) {
    this.props.onClick(event);
  }

  render() {
    return (
      /* jshint ignore:start */
      <div id="div-otsikkorivi">
        <button
          id="button-asetukset"
          className={this.props.nakyma === 'asetukset' ? 'piilotettu' : ''}
          onClick={this.kasitteleClick}
        >
          Asetuksiin
        </button>
        <h1 id="h1-paaotsikko">Othello</h1>
      </div>

      /* jshint ignore:end */
    );
  }
}

class Asetukset extends React.Component {
  constructor(props) {
    super(props);
    this.kasitteleBlur = this.kasitteleBlur.bind(this);
    this.kasitteleChange = this.kasitteleChange.bind(this);
    this.kasitteleSubmit = this.kasitteleSubmit.bind(this);
  }

  kasitteleBlur(event) {
    this.props.onBlur(event);
  }

  kasitteleChange(event) {
    this.props.onChange(event);
  }

  kasitteleSubmit(event) {
    this.props.onSubmit(event);
  }

  render() {
    /* jshint ignore:start */
    return (
      <form action="" id="asetuslomake" onSubmit={this.kasitteleSubmit}>
        <Nimikentta
          pelaaja={1}
          arvo={this.props.nimi1}
          onBlur={this.kasitteleBlur}
          onChange={this.kasitteleChange}
        />
        <Nimikentta
          pelaaja={2}
          arvo={this.props.nimi2}
          onBlur={this.kasitteleBlur}
          onChange={this.kasitteleChange}
        />
        <LaudanKokoSlider
          min={4}
          max={16}
          step={2}
          arvo={this.props.laudanKoko}
          onChange={this.kasitteleChange}
        />

        <input
          id="button-asetukset-submit"
          type="submit"
          form="asetuslomake"
          value="Aloita peli"
        />
      </form>
    );
    /* jshint ignore:end */
  }
}

class Nimikentta extends React.Component {
  constructor(props) {
    super(props);

    this.kasitteleBlur = this.kasitteleBlur.bind(this);
    this.kasitteleChange = this.kasitteleChange.bind(this);
  }

  kasitteleBlur(event) {
    this.props.onBlur(event);
  }

  kasitteleChange(event) {
    this.props.onChange(event);
  }

  render() {
    return (
      /* jshint ignore:start */
      <div className="div-nimikentta">
        <label
          className="label-nimikentta"
          htmlFor={'nimi' + this.props.pelaaja}
        >
          {'Pelaajan ' + this.props.pelaaja + ' nimi:'}
        </label>
        <input
          type="text"
          className="input-text"
          id={'nimi' + this.props.pelaaja}
          value={this.props.arvo}
          // placeholder="Pinja"
          required
          onBlur={this.kasitteleBlur}
          onChange={this.kasitteleChange}
        />
      </div>
      /* jshint ignore:end */
    );
  }
}

class LaudanKokoSlider extends React.Component {
  constructor(props) {
    super(props);

    this.kasitteleChange = this.kasitteleChange.bind(this);
  }

  kasitteleChange(event) {
    this.props.onChange(event);
  }

  render() {
    return (
      /* jshint ignore:start */
      <div className="div-slider">
        <label htmlFor="laudanKoko">Pelilaudan koko: </label>
        <p id="p-slider">{this.props.arvo + 'x' + this.props.arvo}</p>
        <input
          type="range"
          min={this.props.min}
          max={this.props.max}
          step={this.props.step}
          value={this.props.arvo}
          required
          onChange={this.kasitteleChange}
        />
      </div>
      /* jshint ignore:end */
    );
  }
}

class Peli extends React.Component {
  constructor(props) {
    super(props);

    const ruudutAlku = this.annaAloitusAsetelma(props.laudanKoko);
    const vuorossaAlku = 1;
    const sallitutSiirrotAlku = this.annaSallitutSiirrot(
      vuorossaAlku,
      ruudutAlku
    );
    const merkitytRuudutAlku = this.merkitseSallitutRuudut(
      sallitutSiirrotAlku,
      ruudutAlku
    );

    this.state = {
      lkm1: 2,
      lkm2: 2,
      vapaitaRuutuja: props.laudanKoko * props.laudanKoko - 4,
      sallitutSiirrot: sallitutSiirrotAlku,
      ruudut: merkitytRuudutAlku,
      vuorossa: vuorossaAlku,
      skipattujaVuoroja: 0,
      vuoroSkipattiin: false,
      voittaja: null,
    };

    this.kasitteleDrop = this.kasitteleDrop.bind(this);
    this.kaannaVallatutNappulat = this.kaannaVallatutNappulat.bind(this);

    this.merkitseSallitutRuudut = this.merkitseSallitutRuudut.bind(this);
    this.nollaaSallitutRuudut = this.nollaaSallitutRuudut.bind(this);

    this.annaSallitutSiirrot = this.annaSallitutSiirrot.bind(this);
    this.annaKaikkienRivienSiirrot = this.annaKaikkienRivienSiirrot.bind(this);
    this.annaKaikkienSarakkeidenSiirrot = this.annaKaikkienSarakkeidenSiirrot.bind(
      this
    );

    this.laskeVoittaja = this.laskeVoittaja.bind(this);
  }

  annaAloitusAsetelma(laudanKoko) {
    const ruudut = [];
    for (let i = 0; i < laudanKoko; i++) {
      ruudut.push(Array(laudanKoko).fill(0));
    }
    const puolivali = parseInt(laudanKoko / 2);
    const indeksit = [puolivali - 1, puolivali];
    for (let i1 of indeksit) {
      for (let i2 of indeksit) {
        ruudut[i1][i2] = 1 + Math.abs(i1 - i2); // 1 ja 2 vuorotellen
      }
    }
    /* Debuggausta varten pelitilanteita */
    const ruudut6x6v1 = [
      [1, 0, 0, 0, 0, 1],
      [2, 1, 1, 1, 1, 1],
      [2, 1, 1, 1, 1, 2],
      [2, 1, 2, 1, 2, 2],
      [2, 2, 2, 2, 2, 2],
      [2, 2, 2, 2, 3, 3],
    ];
    return ruudut6x6v1;

    // return ruudut;
  }

  annaSallitutSiirrot(pelaaja, ruudut) {
    const tyhja = 0;
    const vastus = pelaaja === 1 ? 2 : 1;

    const regexpit = [];
    // Jos saavutaan oman ja vihollisten nappien jälkeen tyhjään (/1,[2,]+0/)
    const regexStr1 = '' + pelaaja + '[' + vastus + ']+' + tyhja;
    regexpit.push(new RegExp(regexStr1, 'g'));

    // Jos aiemmin oli tyhjä, johon olisi voitu tehdä siirto (/0,[2,]+1/)
    const regexStr2 = '' + tyhja + '[' + vastus + ']+' + pelaaja;
    regexpit.push(new RegExp(regexStr2, 'g'));

    const sallitutSiirrot = [];

    const riviSiirrot = this.annaKaikkienRivienSiirrot(ruudut, regexpit);
    for (let siirto of riviSiirrot) {
      sallitutSiirrot.push(siirto);
    }

    const sarakeSiirrot = this.annaKaikkienSarakkeidenSiirrot(ruudut, regexpit);
    for (let siirto of sarakeSiirrot) {
      sallitutSiirrot.push(siirto);
    }

    const vasenDiagonaaliSiirrot = this.annaVasentenDiagonaalienSiirrot(
      ruudut,
      regexpit
    );
    for (let siirto of vasenDiagonaaliSiirrot) {
      sallitutSiirrot.push(siirto);
    }

    const oikeaDiagonaaliSiirrot = this.annaOikeidenDiagonaalienSiirrot(
      ruudut,
      regexpit
    );
    for (let siirto of oikeaDiagonaaliSiirrot) {
      sallitutSiirrot.push(siirto);
    }

    return sallitutSiirrot;
  }

  annaKaikkienRivienSiirrot(ruudut, regexpit) {
    const siirrot = [];
    for (let i = 0; i < ruudut.length; i++) {
      let rivi = ruudut[i];
      for (let re of regexpit) {
        let rivinSiirrot = this.annaRivinSiirrot(rivi, i, re);
        for (let siirto of rivinSiirrot) {
          siirrot.push(siirto);
        }
      }
    }
    return siirrot;
  }

  annaRivinSiirrot(rivi, i, regex) {
    const riviStr = rivi.reduce((mjono, alkio) => mjono + alkio, '');
    const siirrot = [];
    let osumat;
    while ((osumat = regex.exec(riviStr)) !== null) {
      const hahmo = osumat[0];
      const jHahmo = osumat.index;
      let kaannettavanEtaisyys = hahmo.length - 1;
      const kaannettavat = [];
      while (--kaannettavanEtaisyys) {
        let jKaanto = jHahmo + kaannettavanEtaisyys;
        kaannettavat.push({ i: i, j: jKaanto });
      }
      const tyhjanEtaisyys = hahmo.indexOf('0');
      const jSiirto = jHahmo + tyhjanEtaisyys;
      siirrot.push({
        rivi: i,
        sarake: jSiirto,
        kaannettavat: kaannettavat,
      });
    }
    return siirrot;
  }

  annaKaikkienSarakkeidenSiirrot(ruudut, regexpit) {
    const siirrot = [];
    for (let j = 0; j < ruudut.length; j++) {
      const sarake = this.annaSarakeMatriisista(j, ruudut);
      for (let re of regexpit) {
        const sarakkeenSiirrot = this.annaRivinSiirrot(sarake, j, re);
        for (let siirto of sarakkeenSiirrot) {
          siirto = this.vaihdaSiirronIndeksit(siirto);
          siirrot.push(siirto);
        }
      }
    }
    return siirrot;
  }

  annaSarakeMatriisista(j, matriisi) {
    const sarake = [];
    for (let i = 0; i < matriisi.length; i++) {
      sarake.push(matriisi[i][j]);
    }
    return sarake;
  }

  vaihdaSiirronIndeksit(siirto) {
    const kaannettavatUusi = [];
    for (let kaanto of siirto.kaannettavat) {
      const uusi = {
        i: kaanto.j,
        j: kaanto.i,
      };
      kaannettavatUusi.push(uusi);
    }
    const siirtoUusi = {
      rivi: siirto.sarake,
      sarake: siirto.rivi,
      kaannettavat: kaannettavatUusi,
    };
    return siirtoUusi;
  }

  annaVasentenDiagonaalienSiirrot(ruudut, regexpit) {
    const siirrot = [];
    const diagonaalit = this.annaVasenDiagonaalit(ruudut);
    const lkm = diagonaalit.length;
    for (let k = 0; k < diagonaalit.length; k++) {
      const diag = diagonaalit[k];
      for (let re of regexpit) {
        const diagSiirrot = this.annaRivinSiirrot(diag, k, re);
        for (let siirto of diagSiirrot) {
          siirto = this.muunnaVasenDiagonaalinIndeksit(siirto, k, lkm);
          siirrot.push(siirto);
        }
      }
    }
    return siirrot;
  }

  annaVasenDiagonaalit(ruudut) {
    const diagonaalit = [];
    const pituus = ruudut.length;
    // Nurkissa ei voi olla siirtoa --> sekä i että j käydään vain -2 asti.
    // Ensin kerätään diagonaalit rivien mukaan.
    for (let i = 0; i < pituus - 2; i++) {
      const diag = [];
      for (let k = 0; k < pituus - i; k++) {
        diag.push(ruudut[i + k][k]);
      }
      diagonaalit.push(diag);
    }
    // Sitten kerätään diagonaalit sarakkeiden mukaan.
    for (let j = 1; j < pituus - 2; j++) {
      const diag = [];
      for (let k = 0; k < pituus - j; k++) {
        diag.push(ruudut[k][j + k]);
      }
      diagonaalit.push(diag);
    }
    return diagonaalit;
  }

  // Diagonaalin indeksistä voi päätellä sen sijainnin laudalla:
  // ensin kerättiin diagonaalit keskiviivasta alaspäin (rivejä pitkin), sitten
  // keskiviivasta oikealle (sarakkeita pitkin).
  muunnaVasenDiagonaalinIndeksit(siirto, k, lkm) {
    let iOffset = 0;
    let jOffset = 0;
    const puolivali = lkm / 2;
    const kuljetaanSarakkeitaPitkin = puolivali < k;
    if (kuljetaanSarakkeitaPitkin) {
      iOffset = -k;
      jOffset = k - Math.floor(puolivali);
    }
    const kaannettavatUusi = [];
    for (let kaanto of siirto.kaannettavat) {
      const uusi = {
        i: kaanto.i + kaanto.j + iOffset,
        j: kaanto.j + jOffset,
      };
      kaannettavatUusi.push(uusi);
    }
    const siirtoUusi = {
      rivi: siirto.rivi + siirto.sarake + iOffset,
      sarake: siirto.sarake + jOffset,
      kaannettavat: kaannettavatUusi,
    };
    return siirtoUusi;
  }

  annaOikeidenDiagonaalienSiirrot(ruudut, regexpit) {
    const siirrot = [];
    const diagonaalit = this.annaOikeaDiagonaalit(ruudut);
    const lkm = diagonaalit.length;
    for (let k = 0; k < diagonaalit.length; k++) {
      const diag = diagonaalit[k];
      for (let re of regexpit) {
        const diagSiirrot = this.annaRivinSiirrot(diag, k, re);
        for (let siirto of diagSiirrot) {
          siirto = this.muunnaOikeaDiagonaalinIndeksit(
            siirto,
            k,
            lkm,
            ruudut.length
          );
          siirrot.push(siirto);
        }
      }
    }
    return siirrot;
  }

  // Nurkissa (pituus-1,0) ja (0,pituus-1) ei voi olla siirtoa -->
  // jätetään 2 indeksin väli.
  // Aloitetaan siis vasemmasta alanurkasta: Ensin siitä ylöspäin, sitten siitä oikealle.
  annaOikeaDiagonaalit(ruudut) {
    const diagonaalit = [];
    const pituus = ruudut.length;

    // Ensin kerätään diagonaalit rivien mukaan.
    for (let i = pituus - 1; 1 < i; i--) {
      const diag = [];
      for (let k = 0; k < i + 1; k++) {
        diag.push(ruudut[i - k][k]);
      }
      diagonaalit.push(diag);
    }
    // Sitten kerätään diagonaalit sarakkeiden mukaan.
    for (let j = 1; j < pituus - 2; j++) {
      const diag = [];
      for (let k = 0; k < pituus - j; k++) {
        diag.push(ruudut[pituus - 1 - k][j + k]);
      }
      diagonaalit.push(diag);
    }
    return diagonaalit;
  }

  // Ensin kerättiin diagonaalit nurkasta (pituus-1,0) ylöspäin (rivejä pitkin),
  // sitten samasta nurkasta oikealle (sarakkeita pitkin).
  muunnaOikeaDiagonaalinIndeksit(siirto, k, lkm, laudanPituus) {
    let iOffset = laudanPituus - 1 - 2 * k;
    let jOffset = 0;
    const puolivali = lkm / 2;
    const kuljetaanSarakkeitaPitkin = puolivali < k;
    if (kuljetaanSarakkeitaPitkin) {
      iOffset = laudanPituus - 1 - k;
      jOffset = k - Math.floor(puolivali);
    }
    const kaannettavatUusi = [];
    for (let kaanto of siirto.kaannettavat) {
      const uusi = {
        i: kaanto.i - kaanto.j + iOffset,
        j: kaanto.j + jOffset,
      };
      kaannettavatUusi.push(uusi);
    }
    const siirtoUusi = {
      rivi: siirto.rivi - siirto.sarake + iOffset,
      sarake: siirto.sarake + jOffset,
      kaannettavat: kaannettavatUusi,
    };
    return siirtoUusi;
  }

  merkitseSallitutRuudut(sallitutSiirrot, ruudut) {
    const ruudutUudet = this.kopioiMatriisi(ruudut);

    const sallittu = 3;
    for (let siirto of sallitutSiirrot) {
      ruudutUudet[siirto.rivi][siirto.sarake] = sallittu;
    }
    return ruudutUudet;
  }

  nollaaSallitutRuudut(ruudut) {
    const ruudutUusi = this.kopioiMatriisi(ruudut);
    const sallittu = 3;
    for (let i = 0; i < ruudutUusi.length; i++) {
      for (let j = 0; j < ruudutUusi.length; j++) {
        if (ruudutUusi[i][j] === sallittu) {
          ruudutUusi[i][j] = 0;
        }
      }
    }
    return ruudutUusi;
  }

  laskePelaajanNappulat(pelaaja, ruudut) {
    let lkm = 0;
    for (let rivi of ruudut) {
      for (let ruutu of rivi) {
        if (ruutu === pelaaja) {
          lkm++;
        }
      }
    }
    return lkm;
  }

  laskeVapaatRuudut(ruudut) {
    let lkm = 0;
    for (let rivi of ruudut) {
      for (let ruutu of rivi) {
        if (ruutu === 0) {
          lkm++;
        }
      }
    }
    return lkm;
  }

  kopioiMatriisi(ruudut) {
    const ruudutUusi = [];
    for (let rivi of ruudut) {
      ruudutUusi.push(Array.from(rivi));
    }
    return ruudutUusi;
  }

  kasitteleDrop(event, rivi, sarake) {
    const ruudut = this.state.ruudut;
    const merkinta = ruudut[rivi][sarake];
    const sallittu = 3;
    if (merkinta !== sallittu) {
      return;
    }
    const pelaaja = +event.dataTransfer.getData('pelaaja');
    if (pelaaja !== 1 && pelaaja !== 2) {
      return; // tapahtui virheellinen drop, esimerkiksi tekstiä.
    }

    const uusiTila = this.annaUusiTila(rivi, sarake, pelaaja, this.state);

    let tuplaVuoronTila;
    if (0 < uusiTila.skipattujaVuoroja) {
      tuplaVuoronTila = this.annaUusiTila(
        rivi,
        sarake,
        pelaaja, //uusiTila.vuorossa,
        uusiTila
      );
      tuplaVuoronTila.vuoroSkipattiin = true;
    } else {
      tuplaVuoronTila = uusiTila;
      tuplaVuoronTila.vuoroSkipattiin = false;
    }

    tuplaVuoronTila.skipattujaVuoroja = 0;
    this.setState(tuplaVuoronTila);
  }

  annaUusiTila(rivi, sarake, pelaaja, tila) {
    const ruudutKopio = this.kopioiMatriisi(tila.ruudut);
    let ruudutNollattu = this.nollaaSallitutRuudut(ruudutKopio);
    ruudutNollattu[rivi][sarake] = +pelaaja;

    const ruudutKaannetty = this.kaannaVallatutNappulat(
      rivi,
      sarake,
      pelaaja,
      tila.sallitutSiirrot,
      ruudutNollattu
    );
    const seuraavaPelaaja =
      0 < tila.skipattujaVuoroja ? pelaaja : 1 + (pelaaja % 2);
    const sallitutSiirrotUusi = this.annaSallitutSiirrot(
      seuraavaPelaaja,
      ruudutKaannetty
    );
    const vapaitaRuutujaUusi = this.laskeVapaatRuudut(ruudutKaannetty);
    const vapaitaRuutujaOnJaljella = 0 < vapaitaRuutujaUusi;
    const eiMahdollisiaSiirtoja = sallitutSiirrotUusi.length === 0;
    const vuoroSkipataan = eiMahdollisiaSiirtoja && vapaitaRuutujaOnJaljella;
    const skipattujaVuorojaUusi = vuoroSkipataan ? ++tila.skipattujaVuoroja : 0;

    const peliPaattyy = vapaitaRuutujaUusi === 0 || skipattujaVuorojaUusi === 2;

    const lkm1Uusi = this.laskePelaajanNappulat(1, ruudutKaannetty);
    const lkm2Uusi = this.laskePelaajanNappulat(2, ruudutKaannetty);
    const voittaja = peliPaattyy
      ? this.laskeVoittaja(lkm1Uusi, lkm2Uusi)
      : null;

    // Erikoistapaus: jos peli päättyy ennen kuin lauta on täynnä, niin
    // voittavan pelaajan pisteisiin lisätään tyhjien ruutujen lkm.
    const lkm1Korjattu =
      voittaja === 1 ? lkm1Uusi + vapaitaRuutujaUusi : lkm1Uusi;
    const lkm2Korjattu =
      voittaja === 2 ? lkm2Uusi + vapaitaRuutujaUusi : lkm2Uusi;

    const vuoroJaaValiin = eiMahdollisiaSiirtoja;
    const seuraavaPelaajaOikeasti = vuoroJaaValiin ? pelaaja : seuraavaPelaaja;

    const ruudutMerkitty = this.merkitseSallitutRuudut(
      sallitutSiirrotUusi,
      ruudutKaannetty
    );

    const uusiTila = {
      ruudut: ruudutMerkitty,
      vuorossa: seuraavaPelaajaOikeasti,
      lkm1: lkm1Korjattu,
      lkm2: lkm2Korjattu,
      vapaitaRuutuja: vapaitaRuutujaUusi,
      sallitutSiirrot: sallitutSiirrotUusi,
      voittaja: voittaja,
      skipattujaVuoroja: skipattujaVuorojaUusi,
    };
    return uusiTila;
  }

  kaannaVallatutNappulat(rivi, sarake, pelaaja, sallitutSiirrot, ruudut) {
    const siirrot = sallitutSiirrot.filter(
      (siirto) => siirto.rivi === rivi && siirto.sarake === sarake
    );
    const ruudutUusi = this.kopioiMatriisi(ruudut);
    for (let siirto of siirrot) {
      for (let kaanto of siirto.kaannettavat) {
        ruudutUusi[kaanto.i][kaanto.j] = pelaaja;
      }
    }
    return ruudutUusi;
  }

  laskeVoittaja(lkm1, lkm2) {
    if (lkm1 < lkm2) {
      return 2;
    } else if (lkm2 < lkm1) {
      return 1;
    } else {
      return 0;
    }
  }

  render() {
    /* jshint ignore:start */
    return (
      <div id="div-pelialue">
        <PelaajienTiedot
          nimi1={this.props.nimi1}
          nimi2={this.props.nimi2}
          lkm1={this.state.lkm1}
          lkm2={this.state.lkm2}
          vuorossa={this.state.vuorossa}
          voittaja={this.state.voittaja}
          ruudunKoko={this.props.ruudunKoko}
          ikkunanLeveys={this.props.ikkunanLeveys}
        />
        <Selostusteksti
          nimi1={this.props.nimi1}
          nimi2={this.props.nimi2}
          vuorossa={this.state.vuorossa}
          voittaja={this.state.voittaja}
          vuoroSkipattiin={this.state.vuoroSkipattiin}
        />
        <div id="div-lauta-container">
          <Lauta
            laudanKoko={this.props.laudanKoko}
            ruudunKoko={this.props.ruudunKoko}
            ruudut={this.state.ruudut}
            onDrop={this.kasitteleDrop}
            sallitutSiirrot={this.state.sallitutSiirrot}
          />
        </div>
      </div>
    );
    /* jshint ignore:end */
  }
}

class PelaajienTiedot extends React.Component {
  render() {
    return (
      /* jshint ignore:start */
      <div id="div-tietoalue">
        <PelaajanTiedot
          nimi={this.props.nimi1}
          pelaaja="1"
          vuorossa={this.props.vuorossa}
          voittaja={this.props.voittaja}
          lkm={this.props.lkm1}
          ruudunKoko={this.props.ruudunKoko}
          ikkunanLeveys={this.props.ikkunanLeveys}
        />
        <Pistenaytto
          nimi1={this.props.nimi1}
          nimi2={this.props.nimi2}
          pisteet1={this.props.lkm1}
          pisteet2={this.props.lkm2}
          voittaja={this.props.voittaja}
        />
        <PelaajanTiedot
          nimi={this.props.nimi2}
          pelaaja="2"
          vuorossa={this.props.vuorossa}
          voittaja={this.props.voittaja}
          lkm={this.props.lkm2}
          ruudunKoko={this.props.ruudunKoko}
          ikkunanLeveys={this.props.ikkunanLeveys}
        />
      </div>
      /* jshint ignore:end */
    );
  }
}

function PelaajanTiedot(props) {
  /* jshint ignore:start */
  const onPelaajanVuoro = props.pelaaja == props.vuorossa;
  const peliPaattyi = props.voittaja != null;
  const nappulanLuokka = onPelaajanVuoro && !peliPaattyi ? '' : 'piilotettu';
  const tamaPelaajaVoitti = props.pelaaja == props.voittaja;
  const tekstinLuokka = tamaPelaajaVoitti ? 'korostettu' : '';
  const nappulanKoko = props.ikkunanLeveys <= 600 ? 50 : 80; // hardkoodattu...

  return (
    <div className={'div-pelaajan-tiedot' + props.pelaaja}>
      <p className={tekstinLuokka}>{props.nimi}</p>
      <NappulaDrag
        pelaaja={props.pelaaja}
        ruudunKoko={nappulanKoko}
        luokka={nappulanLuokka}
      />
    </div>
  );
  /* jshint ignore:end */
}

function Pistenaytto(props) {
  const korostus1 = props.voittaja === 1 ? 'korostettu' : '';
  const korostus2 = props.voittaja === 2 ? 'korostettu' : '';
  return (
    /* jshint ignore:start */
    <table>
      <thead>
        <tr>
          <td id="th-pisteet" colSpan="2">
            Pisteet
          </td>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td className={korostus1}>Mustat</td>
          <td className={korostus2}>Valkoiset</td>
        </tr>
        <tr>
          <td className={korostus1}>{props.pisteet1}</td>
          <td className={korostus2}>{props.pisteet2}</td>
        </tr>
      </tbody>
    </table>
    /* jshint ignore:end */
  );
}

class NappulaDrag extends React.Component {
  constructor(props) {
    super(props);

    this.kasitteleDragStart = this.kasitteleDragStart.bind(this);
  }

  kasitteleDragStart(event) {
    event.dataTransfer.setData('pelaaja', this.props.pelaaja);
    event.dataTransfer.effectAllowed = 'all';
  }

  render() {
    const onRaahattava = this.props.luokka === 'piilotettu' ? false : true;
    return (
      /* jshint ignore:start */
      <div
        className="div-keskitetty-sisalto"
        draggable={onRaahattava}
        onDragStart={this.kasitteleDragStart || null}
      >
        <Nappula {...this.props} />
      </div>
      /* jshint ignore:end */
    );
  }
}

function Nappula(props) {
  const ruudunKoko = parseInt(props.ruudunKoko);
  let luokka;
  if (props.onVallattava) {
    luokka = 'circle-vallattava';
  } else {
    luokka = props.pelaaja == '1' ? 'circle-pelaaja1' : 'circle-pelaaja2';
  }
  return (
    /* jshint ignore:start */
    <svg
      version="1.1"
      baseProfile="full"
      width={ruudunKoko}
      height={ruudunKoko}
      xmlns="http://www.w3.org/2000/svg"
      className={props.luokka}
    >
      <circle
        className={luokka}
        cx={ruudunKoko * 0.5}
        cy={ruudunKoko * 0.5}
        r={ruudunKoko * 0.45}
      />
    </svg>
    /* jshint ignore:end */
  );
}

class Selostusteksti extends React.Component {
  constructor(props) {
    super(props);

    this.annaSelostus = this.annaSelostus.bind(this);
    this.annaVuorossaTeksti = this.annaVuorossaTeksti.bind(this);
    this.annaVoittajaTeksti = this.annaVoittajaTeksti.bind(this);
  }

  annaSelostus(vuorossa, vuoroSkipattiin, voittaja) {
    const selostus =
      voittaja === null
        ? this.annaVuorossaTeksti(vuorossa, vuoroSkipattiin)
        : this.annaVoittajaTeksti(voittaja);
    return selostus;
  }

  annaVuorossaTeksti(vuorossa, vuoroSkipattiin) {
    const nimi = this.props['nimi' + vuorossa];
    const teksti = vuoroSkipattiin
      ? 'Ei sallittuja siirtoja, ' + nimi + ' jatkaa'
      : 'Vuorossa: ' + nimi;
    return teksti;
  }

  annaVoittajaTeksti(voittaja) {
    if (0 < voittaja) {
      let voittajanNimi = this.props['nimi' + voittaja];
      return voittajanNimi + ' voitti pelin!';
    } else if (voittaja === 0) {
      return 'Tasapeli!';
    } else {
      return null;
    }
  }

  render() {
    let selostus = this.annaSelostus(
      this.props.vuorossa,
      this.props.vuoroSkipattiin,
      this.props.voittaja
    );
    return (
      /* jshint ignore:start */
      <p id="p-selostus">{selostus}</p>
      /* jshint ignore:end */
    );
  }
}

class Lauta extends React.Component {
  constructor(props) {
    super(props);

    this.state = { vallattavat: [] };

    this.kasitteleDragEnter = this.kasitteleDragEnter.bind(this);
    this.kasitteleDrop = this.kasitteleDrop.bind(this);
  }

  annaVallattavat(rivi, sarake, siirrot) {
    const vallattavat = [];
    for (let siirto of siirrot) {
      if (siirto.rivi === rivi && siirto.sarake === sarake) {
        for (let kaanto of siirto.kaannettavat) {
          vallattavat.push(kaanto);
        }
      }
    }
    return vallattavat;
  }

  kasitteleDragEnter(event, merkinta) {
    if (merkinta != '3') {
      this.setState({ vallattavat: [] });
      return;
    }
    const id = event.target.id; // muotoa r12s5
    const rIndeksi = id.indexOf('r') + 1;
    const sIndeksi = id.indexOf('s') + 1;
    const riviStr = id.substring(rIndeksi, sIndeksi);
    const rivi = parseInt(riviStr);
    const sarakeStr = id.substring(sIndeksi);
    const sarake = parseInt(sarakeStr);

    const sallitutSiirrot = this.props.sallitutSiirrot;
    const vallattavat = this.annaVallattavat(rivi, sarake, sallitutSiirrot);
    this.setState({ vallattavat: vallattavat });
  }

  kasitteleDrop(event, rivi, sarake) {
    this.setState({ vallattavat: [] });
    this.props.onDrop(event, rivi, sarake);
  }

  onkoRuutuVallattava(i, j, vallattavat) {
    let onVallattava = false;
    for (let valtaus of vallattavat) {
      if (valtaus.i == i && valtaus.j == j) {
        onVallattava = true;
        break;
      }
    }
    return onVallattava;
  }

  render() {
    const ruudut = [];
    const laudanKoko = this.props.laudanKoko;
    const ruudunKoko = this.props.ruudunKoko;
    for (let i = 0; i < laudanKoko; i++) {
      for (let j = 0; j < laudanKoko; j++) {
        const onVallattava = this.onkoRuutuVallattava(
          i,
          j,
          this.state.vallattavat
        );
        /* jshint ignore:start */
        const ruutu = (
          <Ruutu
            key={'r' + i + 's' + j}
            rivi={i}
            sarake={j}
            koko={ruudunKoko}
            merkinta={this.props.ruudut[i][j]}
            onDragEnter={this.kasitteleDragEnter}
            onDrop={this.kasitteleDrop}
            onVallattava={onVallattava}
          />
        );
        ruudut.push(ruutu);
        /* jshint ignore:end */
      }
    }
    return (
      /* jshint ignore:start */
      <div
        id="lauta"
        style={{
          gridTemplateColumns:
            'repeat(' + laudanKoko + ', ' + ruudunKoko + 'px)',
        }}
      >
        {ruudut}
      </div>
      /* jshint ignore:end */
    );
  }
}

class Ruutu extends React.Component {
  constructor(props) {
    super(props);

    this.kasitteleDragEnter = this.kasitteleDragEnter.bind(this);
    this.kasitteleDragOver = this.kasitteleDragOver.bind(this);
    this.kasitteleDrop = this.kasitteleDrop.bind(this);

    this.state = {
      onVallattava: this.props.onVallattava,
    };
  }

  // Liitetään tapahtumaan tieto siitä, millaiseen ruutuun saavuttiin.
  kasitteleDragEnter(event) {
    this.props.onDragEnter(event, this.props.merkinta);
  }

  kasitteleDragOver(event) {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'copy';
  }

  kasitteleDrop(event, rivi, sarake) {
    event.preventDefault();
    this.props.onDrop(event, rivi, sarake);
  }

  render() {
    /* jshint ignore:start */
    const ruudunKoko = this.props.koko;
    const merkinta = this.props.merkinta;
    const tyhja = 0;
    const pelaaja1 = 1;
    const pelaaja2 = 2;
    const sallittu = 3;

    let nappula;
    let luokkaSallittu = '';
    if (merkinta === tyhja) {
      nappula = null;
    } else if (merkinta === pelaaja1 || merkinta === pelaaja2) {
      nappula = (
        <Nappula
          pelaaja={this.props.merkinta}
          ruudunKoko={ruudunKoko}
          onVallattava={this.props.onVallattava}
        />
      );
    } else if (merkinta === sallittu) {
      luokkaSallittu = ' sallittu';
    }

    const dimensiot = {
      width: ruudunKoko + 'px',
      height: ruudunKoko + 'px',
    };

    const rivi = this.props.rivi;
    const sarake = this.props.sarake;

    return (
      <div
        id={'r' + this.props.rivi + 's' + this.props.sarake}
        style={dimensiot}
        className={'ruutu' + luokkaSallittu}
        onDragEnter={this.kasitteleDragEnter}
        onDragOver={this.kasitteleDragOver}
        onDrop={(e) => this.kasitteleDrop(e, rivi, sarake)}
      >
        {nappula}
      </div>
    );
    /* jshint ignore:end */
  }
}

/* jshint ignore:start */
ReactDOM.render(<App />, document.getElementById('root'));
/* jshint ignore:end */

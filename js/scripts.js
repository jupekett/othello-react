/** @format */
// Tiedostoni on formatoitu Prettier-lisäosalla, eli aivan kaikki
// asetteluratkaisut eivät ole optimaalisia ennen kuin opin konffaamaan sitä.

/* global React */
/* global ReactDOM */
'use strict';

/**
 * Bonustehtävän vaatimukset:
 * - Kaksi pelaajaa: musta ja valkoinen (musta aloittaa == pelaaja 1)
 * - Asetukset
 *    % Pelaajien nimet
 *    % Pelilaudan koko sliderilla
 *    % Laudan koko välillä 4x4 - 16x16
 *    % Molemmille pelaajille annettava nimi
 *    - Nimi ei saa olla pelkkää whitespacea (oma)
 *    - Pelaajien nimien oltava erit (oma)
 *    % Asetukset eivät saa näkyä pelin aikana.
 * - Pelinäkymä
 *    % Pelaajien nimet laudan vieressä
 *    % Nimien yhteydessä pelaajan laudalla olevien nappuloiden lukumäärä.
 *    % Pelinappulat siirretään laudalle drag & dropilla
 *    % Sallitut siirtoruudut korostetaan laudalla
 *    % Nappulan pudotus on sallittua vain sääntöjen mukaisiin ruutuihin.
 *    - Sääntöjen oltava wikipedian sivun mukaiset https://fi.wikipedia.org/wiki/Othello_(lautapeli)
 *        - EI VIELÄ PÄDE: jos ei sallittuja siirtoja, niin peli ei lopu heti vaan vuoro jää väliin.
 *          Vasta kun kumpikaan ei voi tehdä siirtoja niin loppuu täysin (tai lauta täynnä).
 *    % Pelin päätyttyä voittajan nimi ja nappuloiden määrä korostetaan.
 *    % oma : Sallitun ruudun päälle raahattaessa korostetaan vallattavat nappulat.
 *            Kun poistutaan ruudun päältä niin poistetaan korostus.
 *    - oma: Kun peli päättyy niin kaksi nappulaa: asetuksiin, tai uusi peli.
 * - Tyyli
 *    - Pelilaudan on hyödynnettävä koko selainikkunan vapaa tila (!!!),
 *      mutta säilytettävä pelialueen suhteet järkevinä!
 *    - Sovelluksen oltava responsiivinen: toimittava myös kännykällä.
 */
class App extends React.Component {
  constructor(props) {
    super(props);

    this.state = {
      nakyma: 'peli',
      nimi1: 'Asko',
      nimi2: 'Annastiinaliisatiinamiina',
      laudanKoko: 8, // ruutua per laudan sivu
      ruudunKoko: 80, // pikseliä, vakiokoko jos jotain menee mönkään
      // TODO ruudun koon asettaminen suhteessa ikkunan ja laudan dimensioihin!
    };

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
    // Huomioidaan eri selaimet
    let ikkunanLeveys =
      window.innerWidth ||
      document.documentElement.clientWidth ||
      document.body.clientWidth;

    let ikkunanKorkeus =
      window.innerHeight ||
      document.documentElement.clientHeight ||
      document.body.clientHeight;
    ikkunanKorkeus = ikkunanKorkeus * 0.7;

    let laudanLeveys = // TODO KORJAA!
      ikkunanLeveys < ikkunanKorkeus ? ikkunanLeveys : ikkunanKorkeus;
    const ruudunKoko = laudanLeveys / this.state.laudanKoko;

    return ruudunKoko;
  }

  kasitteleNimenBlur(event) {
    let input = event.target;

    // TODO syötteen sanitointi? Esim. erikoismerkkien kielto regexillä
    if (input.value.trim() === '') {
      input.setCustomValidity('Nimi ei voi olla tyhjä.');
      input.reportValidity();
    } else if (this.state.nimi1.trim() === this.state.nimi2.trim()) {
      input.setCustomValidity('Pelaajien nimien ei kannata olla samat.');
      input.reportValidity();
    }
  }

  kasitteleLomakeChange(event) {
    let input = event.target;
    input.setCustomValidity('');

    switch (input.type) {
      case 'range': {
        this.setState({ laudanKoko: +input.value });
        break;
      }
      case 'text': {
        this.setState({ [input.id]: input.value });
      }
    }
  }

  kasitteleResize() {
    const ruudunKoko = this.annaRuudunKoko();

    this.setState({ ruudunKoko: ruudunKoko });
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
        />
      );

    return (
      <div id="div-sivu">
        <h1 id="h1-paaotsikko">Othello</h1>
        {nakyma}
      </div>
    );
    /* jshint ignore:end */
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
        <label htmlFor="nimi1">Pelaajan 1 nimi:</label>
        <input
          type="text"
          id="nimi1"
          value={this.props.nimi1}
          placeholder="Pinja"
          required
          onBlur={this.kasitteleBlur}
          onChange={this.kasitteleChange}
        />
        <label htmlFor="nimi2">Pelaajan 2 nimi:</label>
        <input
          type="text"
          id="nimi2"
          value={this.props.nimi2}
          required
          onBlur={this.kasitteleBlur}
          onChange={this.kasitteleChange}
          placeholder="Pekka"
        />
        <label htmlFor="laudanKoko">Pelilaudan koko: </label>
        <input
          type="range"
          min="4"
          max="16"
          step="2"
          value={this.props.laudanKoko}
          required
          onChange={this.kasitteleChange}
        />
        <p>{this.props.laudanKoko + 'x' + this.props.laudanKoko}</p>
        <input type="submit" form="asetuslomake" value="Aloita peli" />
      </form>
    );
    /* jshint ignore:end */
  }
}

class Peli extends React.Component {
  constructor(props) {
    super(props);

    const ruudutAlku = this.annaAloitusAsetelma(props.laudanKoko);
    const vuorossaAlku = 1;
    let sallitutSiirrotAlku = this.annaSallitutSiirrot(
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
      vuorossa: vuorossaAlku,
      ruudut: merkitytRuudutAlku,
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
    let ruudut = [];
    for (let i = 0; i < laudanKoko; i++) {
      ruudut.push(Array(laudanKoko).fill(0));
    }
    let puolivali = parseInt(laudanKoko / 2);
    let indeksit = [puolivali - 1, puolivali];
    for (let i1 of indeksit) {
      for (let i2 of indeksit) {
        ruudut[i1][i2] = 1 + Math.abs(i1 - i2); // 1 ja 2 vuorotellen
      }
    }
    return ruudut;
  }

  annaSallitutSiirrot(pelaaja, ruudut) {
    let tyhja = 0;
    let vastus = pelaaja === 1 ? 2 : 1;

    let regexpit = [];
    // Jos saavutaan oman ja vihollisten nappien jälkeen tyhjään (/1,[2,]+0/)
    let regexStr1 = '' + pelaaja + '[' + vastus + ']+' + tyhja;
    regexpit.push(new RegExp(regexStr1, 'g'));

    // Jos aiemmin oli tyhjä, johon olisi voitu tehdä siirto (/0,[2,]+1/)
    let regexStr2 = '' + tyhja + '[' + vastus + ']+' + pelaaja;
    regexpit.push(new RegExp(regexStr2, 'g'));

    let sallitutSiirrot = [];

    let sallitutRiviSiirrot = this.annaKaikkienRivienSiirrot(ruudut, regexpit);
    for (let siirto of sallitutRiviSiirrot) {
      sallitutSiirrot.push(siirto);
    }

    let sallitutSarakeSiirrot = this.annaKaikkienSarakkeidenSiirrot(
      ruudut,
      regexpit
    );
    for (let siirto of sallitutSarakeSiirrot) {
      sallitutSiirrot.push(siirto);
    }

    let sallitutVasenDiagonaaliSiirrot = this.annaVasentenDiagonaalienSiirrot(
      ruudut,
      regexpit
    );
    for (let siirto of sallitutVasenDiagonaaliSiirrot) {
      sallitutSiirrot.push(siirto);
    }

    let sallitutOikeaDiagonaaliSiirrot = this.annaOikeidenDiagonaalienSiirrot(
      ruudut,
      regexpit
    );
    for (let siirto of sallitutOikeaDiagonaaliSiirrot) {
      sallitutSiirrot.push(siirto);
    }

    return sallitutSiirrot;
  }

  annaKaikkienRivienSiirrot(ruudut, regexpit) {
    let siirrot = [];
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
    let riviStr = rivi.reduce((mjono, alkio) => mjono + alkio, '');
    let siirrot = [];
    let osumat;
    while ((osumat = regex.exec(riviStr)) !== null) {
      let hahmo = osumat[0];
      let jHahmo = osumat.index;
      let kaannettavanEtaisyys = hahmo.length - 1;
      let kaannettavat = [];
      while (--kaannettavanEtaisyys) {
        let jKaanto = jHahmo + kaannettavanEtaisyys;
        kaannettavat.push({ i: i, j: jKaanto });
      }
      let tyhjanEtaisyys = hahmo.indexOf('0');
      let jSiirto = jHahmo + tyhjanEtaisyys;
      siirrot.push({
        rivi: i,
        sarake: jSiirto,
        kaannettavat: kaannettavat,
      });
    }
    return siirrot;
  }

  annaKaikkienSarakkeidenSiirrot(ruudut, regexpit) {
    let siirrot = [];
    for (let j = 0; j < ruudut.length; j++) {
      let sarake = this.annaSarakeMatriisista(j, ruudut);
      for (let re of regexpit) {
        let sarakkeenSiirrot = this.annaRivinSiirrot(sarake, j, re);
        for (let siirto of sarakkeenSiirrot) {
          siirto = this.vaihdaSiirronIndeksit(siirto);
          siirrot.push(siirto);
        }
      }
    }
    return siirrot;
  }

  annaSarakeMatriisista(j, matriisi) {
    let sarake = [];
    for (let i = 0; i < matriisi.length; i++) {
      sarake.push(matriisi[i][j]);
    }
    return sarake;
  }

  vaihdaSiirronIndeksit(siirto) {
    let kaannettavatUusi = [];
    for (let kaanto of siirto.kaannettavat) {
      let uusi = {
        i: kaanto.j,
        j: kaanto.i,
      };
      kaannettavatUusi.push(uusi);
    }
    let siirtoUusi = {
      rivi: siirto.sarake,
      sarake: siirto.rivi,
      kaannettavat: kaannettavatUusi,
    };
    return siirtoUusi;
  }

  annaVasentenDiagonaalienSiirrot(ruudut, regexpit) {
    let siirrot = [];
    let diagonaalit = this.annaVasenDiagonaalit(ruudut);
    let lkm = diagonaalit.length;
    for (let k = 0; k < diagonaalit.length; k++) {
      let diag = diagonaalit[k];
      for (let re of regexpit) {
        let diagSiirrot = this.annaRivinSiirrot(diag, k, re);
        for (let siirto of diagSiirrot) {
          siirto = this.muunnaVasenDiagonaalinIndeksit(siirto, k, lkm);
          siirrot.push(siirto);
        }
      }
    }
    return siirrot;
  }

  annaVasenDiagonaalit(ruudut) {
    let diagonaalit = [];
    let pituus = ruudut.length;
    // Nurkissa ei voi olla siirtoa --> sekä i että j käydään vain -2 asti.
    // Ensin kerätään diagonaalit rivien mukaan.
    for (let i = 0; i < pituus - 2; i++) {
      let diag = [];
      for (let k = 0; k < pituus - i; k++) {
        diag.push(ruudut[i + k][k]);
      }
      diagonaalit.push(diag);
    }
    // Sitten kerätään diagonaalit sarakkeiden mukaan.
    for (let j = 1; j < pituus - 2; j++) {
      let diag = [];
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
    let puolivali = lkm / 2;
    let kuljetaanSarakkeitaPitkin = puolivali < k;
    if (kuljetaanSarakkeitaPitkin) {
      iOffset = -k;
      jOffset = k - Math.floor(puolivali);
    }
    let kaannettavatUusi = [];
    for (let kaanto of siirto.kaannettavat) {
      let uusi = {
        i: kaanto.i + kaanto.j + iOffset,
        j: kaanto.j + jOffset,
      };
      kaannettavatUusi.push(uusi);
    }
    let siirtoUusi = {
      rivi: siirto.rivi + siirto.sarake + iOffset,
      sarake: siirto.sarake + jOffset,
      kaannettavat: kaannettavatUusi,
    };
    return siirtoUusi;
  }

  annaOikeidenDiagonaalienSiirrot(ruudut, regexpit) {
    let siirrot = [];
    let diagonaalit = this.annaOikeaDiagonaalit(ruudut);
    let lkm = diagonaalit.length;
    for (let k = 0; k < diagonaalit.length; k++) {
      let diag = diagonaalit[k];
      for (let re of regexpit) {
        let diagSiirrot = this.annaRivinSiirrot(diag, k, re);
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
    let diagonaalit = [];
    let pituus = ruudut.length;

    // Ensin kerätään diagonaalit rivien mukaan.
    for (let i = pituus - 1; 1 < i; i--) {
      let diag = [];
      for (let k = 0; k < i + 1; k++) {
        diag.push(ruudut[i - k][k]);
      }
      diagonaalit.push(diag);
    }
    // Sitten kerätään diagonaalit sarakkeiden mukaan.
    for (let j = 1; j < pituus - 2; j++) {
      let diag = [];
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
    let puolivali = lkm / 2;
    let kuljetaanSarakkeitaPitkin = puolivali < k;
    if (kuljetaanSarakkeitaPitkin) {
      iOffset = laudanPituus - 1 - k;
      jOffset = k - Math.floor(puolivali);
    }
    let kaannettavatUusi = [];
    for (let kaanto of siirto.kaannettavat) {
      let uusi = {
        i: kaanto.i - kaanto.j + iOffset,
        j: kaanto.j + jOffset,
      };
      kaannettavatUusi.push(uusi);
    }
    let siirtoUusi = {
      rivi: siirto.rivi - siirto.sarake + iOffset,
      sarake: siirto.sarake + jOffset,
      kaannettavat: kaannettavatUusi,
    };
    return siirtoUusi;
  }

  merkitseSallitutRuudut(sallitutSiirrot, ruudut) {
    let ruudutUudet = this.kopioiMatriisi(ruudut);

    let sallittu = 3;
    for (let siirto of sallitutSiirrot) {
      ruudutUudet[siirto.rivi][siirto.sarake] = sallittu;
    }
    return ruudutUudet;
  }

  nollaaSallitutRuudut(ruudut) {
    let ruudutUusi = this.kopioiMatriisi(ruudut);
    let sallittu = 3;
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

  kopioiMatriisi(ruudut) {
    let ruudutUusi = [];
    for (let rivi of ruudut) {
      ruudutUusi.push(Array.from(rivi));
    }
    return ruudutUusi;
  }

  kasitteleDrop(event, rivi, sarake) {
    let ruudut = this.state.ruudut;
    let merkinta = ruudut[rivi][sarake];
    let sallittu = 3;
    if (merkinta !== sallittu) {
      return;
    }
    let pelaaja = +event.dataTransfer.getData('pelaaja');
    let ruudutUusi = this.kopioiMatriisi(ruudut);
    ruudutUusi = this.nollaaSallitutRuudut(ruudutUusi);
    ruudutUusi[rivi][sarake] = +pelaaja;

    ruudutUusi = this.kaannaVallatutNappulat(
      rivi,
      sarake,
      pelaaja,
      this.state.sallitutSiirrot,
      ruudutUusi
    );

    let seuraavaPelaaja = pelaaja === 1 ? 2 : 1;
    let sallitutSiirrotUusi = this.annaSallitutSiirrot(
      seuraavaPelaaja,
      ruudutUusi
    );
    ruudutUusi = this.merkitseSallitutRuudut(sallitutSiirrotUusi, ruudutUusi);

    let lkm1Uusi = this.laskePelaajanNappulat(1, ruudutUusi);
    let lkm2Uusi = this.laskePelaajanNappulat(2, ruudutUusi);
    let vapaitaRuutujaUusi = --this.state.vapaitaRuutuja;

    this.setState({
      ruudut: ruudutUusi,
      vuorossa: seuraavaPelaaja,
      lkm1: lkm1Uusi,
      lkm2: lkm2Uusi,
      vapaitaRuutuja: vapaitaRuutujaUusi,
      sallitutSiirrot: sallitutSiirrotUusi,
    });
    // TODO jos ei sallittuja siirtoja, niin vuoro jää väliin!
    //      Vasta jos kumpikaan ei voi tehdä siirtoja, niin päättyy.
    if (vapaitaRuutujaUusi === 0 || sallitutSiirrotUusi.length === 0) {
      let voittaja = this.laskeVoittaja(lkm1Uusi, lkm2Uusi);
      this.setState({ voittaja: voittaja });
    }
  }

  kaannaVallatutNappulat(rivi, sarake, pelaaja, sallitutSiirrot, ruudut) {
    let siirrot = sallitutSiirrot.filter(
      (siirto) => siirto.rivi === rivi && siirto.sarake === sarake
    );
    let ruudutUusi = this.kopioiMatriisi(ruudut);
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
        />
        <Lauta
          laudanKoko={this.props.laudanKoko}
          ruudunKoko={this.props.ruudunKoko}
          ruudut={this.state.ruudut}
          onDrop={this.kasitteleDrop}
          sallitutSiirrot={this.state.sallitutSiirrot}
        />
      </div>
    );
    /* jshint ignore:end */
  }
}

class PelaajienTiedot extends React.Component {
  constructor(props) {
    super(props);

    this.annaIlmoitus = this.annaIlmoitus.bind(this);
    this.annaVoittajaTeksti = this.annaVoittajaTeksti.bind(this);
  }

  annaIlmoitus(voittaja) {
    let ilmoitus;
    if (voittaja === null) {
      let vuorossaOlevanNimi = this.props['nimi' + this.props.vuorossa];
      ilmoitus = 'Vuorossa: ' + vuorossaOlevanNimi;
    } else {
      ilmoitus = this.annaVoittajaTeksti(voittaja);
    }
    return ilmoitus;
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
    // Jos peli ei ole päättynyt, niin näytetään kenen vuoro on seuraavaksi.
    // Muuten ilmoitetaan voittaja.
    // let ilmoitus = this.annaIlmoitus(this.props.voittaja); TODO poista tai siirrä
    return (
      /* jshint ignore:start */
      <div id="div-tietoalue">
        {/* <h3 id="ilmoitus">{ilmoitus}</h3> TODO siirrä oikeaan kohtaan tai poista*/}
        <PelaajanTiedot
          nimi={this.props.nimi1}
          pelaaja="1"
          vuorossa={this.props.vuorossa}
          voittaja={this.props.voittaja}
          lkm={this.props.lkm1}
          ruudunKoko={this.props.ruudunKoko}
        />
        <Pistenaytto
          nimi1={this.props.nimi1}
          nimi2={this.props.nimi2}
          pisteet1={this.props.lkm1}
          pisteet2={this.props.lkm2}
        />
        <PelaajanTiedot
          nimi={this.props.nimi2}
          pelaaja="2"
          vuorossa={this.props.vuorossa}
          voittaja={this.props.voittaja}
          lkm={this.props.lkm2}
          ruudunKoko={this.props.ruudunKoko}
        />
      </div>
      /* jshint ignore:end */
    );
  }
}

function PelaajanTiedot(props) {
  /* jshint ignore:start */
  let tamanPelaajanVuoro = props.pelaaja == props.vuorossa;
  let raahausNappula = tamanPelaajanVuoro ? (
    <NappulaDrag pelaaja={props.pelaaja} ruudunKoko={props.ruudunKoko} />
  ) : null;
  let peliPaattyi = props.voittaja != null;
  let korostus = '';
  if (peliPaattyi) {
    raahausNappula = null;
    let tamaPelaajaVoitti = props.pelaaja == props.voittaja;
    if (tamaPelaajaVoitti) {
      korostus = 'korostus';
    }
  }
  let varitTeksti = props.pelaaja == '1' ? 'mustat' : 'valkoiset';

  return (
    <div className={'div-pelaajan-tiedot' + props.pelaaja}>
      <p className={'p-pelaaja ' + korostus}>
        {props.nimi} - {varitTeksti}
      </p>
      {raahausNappula}
    </div>
  );
  /* jshint ignore:end */
}

function Pistenaytto(props) {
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
          <td>Mustat</td>
          <td>Valkoiset</td>
        </tr>
        <tr>
          <td>{props.pisteet1}</td>
          <td>{props.pisteet2}</td>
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
    return (
      /* jshint ignore:start */
      <div
        className="div-keskitetty-sisalto"
        draggable="true"
        onDragStart={this.kasitteleDragStart || null}
      >
        <Nappula {...this.props} />
      </div>
      /* jshint ignore:end */
    );
  }
}

function Nappula(props) {
  let ruudunKoko = parseInt(props.ruudunKoko);
  let luokka;
  if (props.vallattava) {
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

class Lauta extends React.Component {
  constructor(props) {
    super(props);

    this.state = {
      vallattavat: [],
    };

    this.kasitteleDragEnter = this.kasitteleDragEnter.bind(this);
    this.kasitteleDrop = this.kasitteleDrop.bind(this);
  }

  annaVallattavat(rivi, sarake, siirrot) {
    let vallattavat = [];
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
    let id = event.target.id; // muotoa r12s5
    let rIndeksi = id.indexOf('r') + 1;
    let sIndeksi = id.indexOf('s') + 1;
    let riviStr = id.substring(rIndeksi, sIndeksi);
    let rivi = parseInt(riviStr);
    let sarakeStr = id.substring(sIndeksi);
    let sarake = parseInt(sarakeStr);

    let sallitutSiirrot = this.props.sallitutSiirrot;
    let vallattavat = this.annaVallattavat(rivi, sarake, sallitutSiirrot);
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
    let ruudut = [];
    let laudanKoko = this.props.laudanKoko;
    let ruudunKoko = this.props.ruudunKoko;
    for (let i = 0; i < laudanKoko; i++) {
      for (let j = 0; j < laudanKoko; j++) {
        let onVallattava = this.onkoRuutuVallattava(
          i,
          j,
          this.state.vallattavat
        );
        /* jshint ignore:start */
        let ruutu = (
          <Ruutu
            key={'' + i + j}
            rivi={i}
            sarake={j}
            koko={ruudunKoko}
            merkinta={this.props.ruudut[i][j]}
            onDragEnter={this.kasitteleDragEnter}
            onDragLeave={this.kasitteleDragLeave}
            onDrop={this.kasitteleDrop}
            vallattava={onVallattava}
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
        // Seuraava luo ruudukosta oikean kokoisen dynaamisesti :-)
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
      ruudunKoko: this.props.ruudunKoko,
      onVallattava: this.props.vallattava,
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
    let ruudunKoko = this.props.koko;
    let merkinta = this.props.merkinta;
    let tyhja = 0;
    let pelaaja1 = 1;
    let pelaaja2 = 2;
    let sallittu = 3;

    let nappula;
    let luokkaSallittu = '';
    if (merkinta === tyhja) {
      nappula = null;
    } else if (merkinta === pelaaja1 || merkinta === pelaaja2) {
      nappula = (
        <Nappula
          pelaaja={this.props.merkinta}
          ruudunKoko={ruudunKoko}
          vallattava={this.props.vallattava}
        />
      );
    } else if (merkinta === sallittu) {
      luokkaSallittu = ' sallittu';
    }

    let dimensiot = {
      width: ruudunKoko + 'px',
      height: ruudunKoko + 'px',
    };

    let rivi = this.props.rivi;
    let sarake = this.props.sarake;

    return (
      <div
        id={'r' + this.props.rivi + 's' + this.props.sarake}
        style={dimensiot}
        className={'ruutu' + luokkaSallittu}
        onDragEnter={this.kasitteleDragEnter}
        onDragOver={this.kasitteleDragOver}
        onDragLeave={this.kasitteleDragLeave}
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

/** @format */
// Tiedostoni on formatoitu Prettier-lisäosalla, eli aivan kaikki
// asetteluratkaisut eivät ole optimaalisia ennen kuin opin konffaamaan sitä.

/* global React */
/* global ReactDOM */
'use strict';

/**
 * Bonustehtävän vaatimukset:
 * % Kaksi pelaajaa: musta ja valkoinen (musta aloittaa == pelaaja 1)
 * % Asetukset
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
 *    % oma: Sallitun ruudun päälle raahattaessa korostetaan käännettävät nappulat.
 *           Kun poistutaan ruudun päältä niin poistetaan korostus.
 * - Tyyli
 *    % Pelilaudan on hyödynnettävä koko selainikkunan vapaa tila,
 *      mutta säilytettävä pelialueen suhteet järkevinä!
 *    - Sovelluksen oltava responsiivinen: toimittava myös kännykällä.
 *        % ulkoasu
 *        - HUOM!! HTML5 Drag-n-drop ei toimi mobiili-Chromella!
 *          Pitäisi lisäksi antaa tuki touch-komennoille, mutta alkaa tuntua
 *          jo liian suurelta hommalta tähän pistemäärään nähden.
 */

/**
 * Othello-sivun pääkomponentti.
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
    this.kasitteleAsetuksiinClick = this.kasitteleAsetuksiinClick.bind(this);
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

  /**
   * Palauttaa pelissä käytettävän pelilaudan ruudun koon pikseleissä.
   * @returns {number}
   */
  annaRuudunKoko() {
    const ikkunanLeveys = this.annaIkkunanLeveys();
    const ikkunanKorkeus = this.annaIkkunanKorkeus();

    // Käytettävän korkeuden arvot on hardkoodattu, koska en keksinyt tapaa
    // päästä käsiksi lapsikomponentissa olevan div-elementin dimensioihin.
    // Mobiilinäkymän minimikorkeudessa on huomioita mobiili-Chromen yläpalkki,
    // ja sivun tiiviimmät tyylit.
    const onPieniNaytto = ikkunanLeveys <= 600;
    const minimikorkeus = onPieniNaytto ? 170 : 220;
    const kaytettavaKorkeus = ikkunanKorkeus - minimikorkeus;
    const maksimiKorkeus =
      kaytettavaKorkeus < minimikorkeus ? minimikorkeus : kaytettavaKorkeus;

    let laudanLeveys =
      ikkunanLeveys < maksimiKorkeus ? ikkunanLeveys : maksimiKorkeus;
    const ruudunKoko = laudanLeveys / this.state.laudanKoko;

    return Math.floor(ruudunKoko);
  }

  /**
   * Palauttaa ikkunan leveyden pikseleissä.
   * @returns {number}
   */
  annaIkkunanLeveys() {
    return (
      window.innerWidth ||
      document.documentElement.clientWidth ||
      document.body.clientWidth
    );
  }

  /**
   * Palauttaa ikkunan korkeuden pikseleissä.
   * @returns {number}
   */
  annaIkkunanKorkeus() {
    return (
      window.innerHeight ||
      document.documentElement.clientHeight ||
      document.body.clientHeight
    );
  }

  /**
   * Vaihtaa pelin näkymäksi 'asetukset'.
   * @param {Object} event - Buttonin klikkaustapahtuma.
   */
  kasitteleAsetuksiinClick(event) {
    this.setState({ nakyma: 'asetukset' });
  }

  /**
   * Tarkistaa nimen tekstikentän syötteen ja asettaa tarvittaessa
   * virheilmoitukset.
   * @param {Object} event - Asetuslomakkeen tekstikentän blur-tapahtuma.
   */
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

  /**
   * Asettaa asetukset-sivun lomakkeen muutokset tilaan.
   * @param {Object} event - Asetuslomakkeen inputin change-tapahtuma.
   */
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

  /**
   * Päivittää tilaan peliruudun koon ja selainikkunan leveyden.
   */
  kasitteleResize() {
    const ruudunKoko = this.annaRuudunKoko();
    const ikkunanLeveys = this.annaIkkunanLeveys();
    this.setState({
      ruudunKoko: ruudunKoko,
      ikkunanLeveys: ikkunanLeveys,
    });
  }

  /**
   * Asettaa asetukset tilaan peliä varten.
   * @param {Object} event - Asetussivun lomakkeen submit-tapahtuma.
   */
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
    const taustanLuokka =
      this.state.nakyma === 'asetukset' ? 'asetusten-tausta' : 'pelin-tausta';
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
      <div id="div-sivu" className={taustanLuokka}>
        <Otsikkorivi
          nakyma={this.state.nakyma}
          onClick={this.kasitteleAsetuksiinClick}
        />
        {nakyma}
      </div>
    );
    /* jshint ignore:end */
  }
}

/**
 * Komponentti otsikkoriville.
 */
class Otsikkorivi extends React.Component {
  constructor(props) {
    super(props);
    this.kasitteleAsetuksiinClick = this.kasitteleAsetuksiinClick.bind(this);
  }

  /**
   * Käsittelee 'Asetuksiin'-buttonin click-tapahtuman.
   * @param {Object} event
   */
  kasitteleAsetuksiinClick(event) {
    this.props.onClick(event);
  }

  render() {
    return (
      /* jshint ignore:start */
      <div id="div-otsikkorivi">
        <button
          id="button-asetukset"
          className={this.props.nakyma === 'asetukset' ? 'piilotettu' : ''}
          onClick={this.kasitteleAsetuksiinClick}
        >
          Asetuksiin
        </button>
        <h1 id="h1-paaotsikko">Othello</h1>
      </div>
      /* jshint ignore:end */
    );
  }
}

/**
 * Asetussivun komponentti.
 */
class Asetukset extends React.Component {
  constructor(props) {
    super(props);
    this.kasitteleBlur = this.kasitteleBlur.bind(this);
    this.kasitteleChange = this.kasitteleChange.bind(this);
    this.kasitteleSubmit = this.kasitteleSubmit.bind(this);
  }

  /**
   * Käsittelee nimikentän blur-tapahtuman.
   * @param {Object} event
   */
  kasitteleBlur(event) {
    this.props.onBlur(event);
  }

  /**
   * Käsittelee lomakkeen kenttien change-tapahtuman.
   * @param {Object} event
   */
  kasitteleChange(event) {
    this.props.onChange(event);
  }

  /**
   * Käsittelee lomakkeen submit-tapahtuman.
   * @param {Object} event
   */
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

/**
 * Asetussivun nimikentän komponentti.
 */
class Nimikentta extends React.Component {
  constructor(props) {
    super(props);
    this.kasitteleBlur = this.kasitteleBlur.bind(this);
    this.kasitteleChange = this.kasitteleChange.bind(this);
  }

  /**
   * Käsittelee tekstikentän blur-tapahtuman.
   * @param {Object} event
   */
  kasitteleBlur(event) {
    this.props.onBlur(event);
  }

  /**
   * Käsittelee tekstikentän change-tapahtuman.
   * @param {Object} event
   */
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
          required
          onBlur={this.kasitteleBlur}
          onChange={this.kasitteleChange}
        />
      </div>
      /* jshint ignore:end */
    );
  }
}

/**
 * Komponentti asetussivun laudan koon valitsemiseen sliderilla.
 */
class LaudanKokoSlider extends React.Component {
  constructor(props) {
    super(props);
    this.kasitteleChange = this.kasitteleChange.bind(this);
  }

  /**
   * Käsittelee range-inputin change-tapahtuman.
   * @param {Object} event
   */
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

/**
 * Komponentti Othello-pelille.
 */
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
      ruudut: merkitytRuudutAlku,
      lkm1: 2,
      lkm2: 2,
      vapaitaRuutuja: props.laudanKoko * props.laudanKoko - 4,
      vuorossa: vuorossaAlku,
      skipattujaVuoroja: 0,
      vuoroSkipattiin: false,
      sallitutSiirrot: sallitutSiirrotAlku,
      kaannettavat: [],
      voittaja: null,
      kosketusX: 0,
      kosketusY: 0,
    };

    this.kasitteleDragEnter = this.kasitteleDragEnter.bind(this);
    this.kasitteleDrop = this.kasitteleDrop.bind(this);
    this.kasitteleTouchStart = this.kasitteleTouchStart.bind(this);
    this.kasitteleTouchMove = this.kasitteleTouchMove.bind(this);
    this.kasitteleTouchEnd = this.kasitteleTouchEnd.bind(this);
    this.paivitaKosketus = this.paivitaKosketus.bind(this);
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

  /**
   * Pelilaudan tilanne jollain ajanhetkellä. Ruutujen mahdolliset numerot:
   *  - 0: tyhjä ruutu
   *  - 1: ruudussa on musta nappula
   *  - 2: ruudussa on valkoinen nappula
   *  - 3: ruutuun on luvallista tehdä siirto
   * @typedef {Array<Array<number>>} Ruudut
   */

  /**
   * Palauttaa Othello-pelin aloitusasetelman.
   * @param {number} laudanKoko - Laudan sivun pituus ruutujen lukumääränä.
   * @returns {Ruudut}
   */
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
    /* const ruudut6x6v1 = [
      [1, 0, 0, 0, 0, 1],
      [2, 1, 1, 1, 1, 1],
      [2, 1, 1, 1, 1, 2],
      [2, 1, 2, 1, 2, 2],
      [2, 2, 2, 2, 2, 2],
      [2, 2, 2, 2, 3, 3],
    ];
    return ruudut6x6v1; */

    return ruudut;
  }

  /**
   * Siirron seurauksena käännettävän nappulan sijainti pelilaudalla.
   * @typedef {Object} Kaannettava
   * @property {number} i - Nappulan rivi pelilaudalla.
   * @property {number} j - Nappulan sarake pelilaudalla.
   */

  /**
   * Pelaajan siirto: mihin ruutuun siirto kohdistuu, ja mistä ruuduista
   * vastustajan nappeja käännettäisiin.
   * @typedef {Object} Siirto
   * @property {number} rivi - Siirron rivi pelilaudalla.
   * @property {number} sarake - Siirron sarake pelilaudalla.
   * @property {Array<Kaannettava>} kaannettavat - Siirron seurauksena
   * käännettäät vastustajan nappulat.
   */

  /**
   * Palauttaa sääntöjen mukaiset pelaajalle mahdolliset siirrot.
   * @param {number} pelaaja - 1: mustat, 2: valkoiset.
   * @param {Ruudut} ruudut
   * @returns {Array<Siirto>} Pelaajan mahdolliset siirrot.
   */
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
    const vasenDiagonaaliSiirrot = this.annaLaskevienDiagonaalienSiirrot(
      ruudut,
      regexpit
    );
    for (let siirto of vasenDiagonaaliSiirrot) {
      sallitutSiirrot.push(siirto);
    }
    const oikeaDiagonaaliSiirrot = this.annaNousevienDiagonaalienSiirrot(
      ruudut,
      regexpit
    );
    for (let siirto of oikeaDiagonaaliSiirrot) {
      sallitutSiirrot.push(siirto);
    }
    return sallitutSiirrot;
  }

  /**
   * Laskee ja palauttaa säännöllisiä lausekkeita vastaavat siirrot
   * pelilaudan horisontaalisilta riveiltä.
   * @param {Ruudut} ruudut
   * @param {Array<RegExp>} regexpit - Säännölliset lausekkeet kahdelle
   * erilaiselle mahdolliselle siirrolle.
   * @returns {Array<Siirto>}
   */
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

  /**
   * Palauttaa säännöllistä lauseketta vastaavat siirrot riviltä.
   * Toimii identtisesti kokonaislukutaulukoille, jotka kuvastavat
   * vaikkapa saraketta tai diagonaalista riviä.
   * @param {Array<number>} rivi - Tarkistettava pelilaudan rivi.
   * @param {number} i - Rivin indeksi pelilaudalla.
   * @param {RegExp} regex - Siirtotyypin säännöllinen lauseke.
   * @returns {Array<Siirto>}
   */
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

  /**
   * Palauttaa säännöllisiä lausekkeita vastaavat siirrot
   * pelilaudan vertikaalisilta sarakkeilta.
   * @param {Ruudut} ruudut
   * @param {Array<RegExp>} regexpit - Säännölliset lausekkeet kahdelle
   * erilaiselle mahdolliselle siirrolle.
   * @returns {Array<Siirto>}
   */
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

  /**
   * Palauttaa sarakkeen kaksiulotteisesta matriisista.
   * @param {number} j - Sarakkeen indeksi matriisissa.
   * @param {Array<Array<any>>} matriisi
   * @returns {Array<any>}
   */
  annaSarakeMatriisista(j, matriisi) {
    const sarake = [];
    for (let i = 0; i < matriisi.length; i++) {
      sarake.push(matriisi[i][j]);
    }
    return sarake;
  }

  /**
   * Vaihtaa siirron rivin ja sarakkeen arvot päikseen ja siirrossa
   * käännettävien nappuloiden rivien ja sarakkeiden arvot päikseen.
   * @param {Siirto} siirto
   * @returns {Siirto}
   */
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

  /**
   * Laskee ja palauttaa mahdolliset sääntöjen mukaiset siirrot
   * pelilaudan "vasemmalta oikealle laskevista" diagonaaleista.
   * @param {Ruudut} ruudut
   * @param {Array<RegExp>} regexpit - Säännölliset lausekkeet kahdelle
   * erilaiselle luvalliselle siirrolle.
   * @returns {Array<Siirto>}
   */
  annaLaskevienDiagonaalienSiirrot(ruudut, regexpit) {
    const siirrot = [];
    const diagonaalit = this.annaLaskevatDiagonaalit(ruudut);
    const lkm = diagonaalit.length;
    for (let k = 0; k < diagonaalit.length; k++) {
      const diag = diagonaalit[k];
      for (let re of regexpit) {
        const diagSiirrot = this.annaRivinSiirrot(diag, k, re);
        for (let siirto of diagSiirrot) {
          siirto = this.muunnaLaskevanDiagonaalinIndeksit(siirto, k, lkm);
          siirrot.push(siirto);
        }
      }
    }
    return siirrot;
  }

  /**
   * Palauttaa pelilaudan "vasemmalta oikealle laskevat" diagonaalit.
   * Nurkissa [0,pituus-1] ja [0,pituus-1] ei voi olla siirtoa -->
   * jätetään 2 indeksin väli. Aloitetaan siis vasemmasta ylänurkasta:
   * Ensin siitä alaspäin, sitten siitä oikealle.
   * @param {Ruudut} ruudut
   * @returns {Array<Array<number>>} Lista diagonaalisista riveistä.
   */
  annaLaskevatDiagonaalit(ruudut) {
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

  /**
   * Muuntaa "vasemmalta oikealle laskevan" diagonaalin mukaisesti tapahtuvan
   * siirron ja siirrossa käännettävien nappuloiden rivien ja sarakkeiden
   * indeksit takaisin pelilaudan i-j-koordinaatteihin.
   * Diagonaalin indeksistä voi päätellä sen sijainnin laudalla:
   * ensin kerättiin diagonaalit keskiviivasta alaspäin (rivejä pitkin), sitten
   * keskiviivasta oikealle (sarakkeita pitkin).
   * @param {Siirto} siirto
   * @param {number} k - Diagonaalin indeksi laskevien diagonaalien taulukossa.
   * @param {number} lkm - Diagonaalirivien lukumäärä.
   * @returns {Siirto} Siirto, jonka indeksit ja sarakkeet ovat nyt luettavissa
   * suoraan pelilaudan i-j-koordinaatteina.
   */
  muunnaLaskevanDiagonaalinIndeksit(siirto, k, lkm) {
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

  /**
   * Laskee ja palauttaa mahdolliset sääntöjen mukaiset siirrot
   * pelilaudan "vasemmalta oikealle nousevista" diagonaaleista.
   * @param {Ruudut} ruudut
   * @param {Array<RegExp>} regexpit - Säännölliset lausekkeet kahdelle
   * erilaiselle luvalliselle siirrolle.
   * @returns {Array<Siirto>}
   */
  annaNousevienDiagonaalienSiirrot(ruudut, regexpit) {
    const siirrot = [];
    const diagonaalit = this.annaNousevatDiagonaalit(ruudut);
    const lkm = diagonaalit.length;
    for (let k = 0; k < diagonaalit.length; k++) {
      const diag = diagonaalit[k];
      for (let re of regexpit) {
        const diagSiirrot = this.annaRivinSiirrot(diag, k, re);
        for (let siirto of diagSiirrot) {
          siirto = this.muunnaNousevanDiagonaalinIndeksit(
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

  /**
   * Palauttaa pelilaudan "vasemmalta oikealle nousevat" diagonaalit.
   * Nurkissa [pituus-1,0] ja [0,pituus-1] ei voi olla siirtoa -->
   * jätetään 2 indeksin väli. Aloitetaan siis vasemmasta alanurkasta:
   * Ensin siitä ylöspäin, sitten siitä oikealle.
   * @param {Ruudut} ruudut
   * @returns {Array<Array<number>>} Lista diagonaalisista riveistä.
   */
  annaNousevatDiagonaalit(ruudut) {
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

  /**
   * Muuntaa "vasemmalta oikealle nousevan" diagonaalin mukaisesti tapahtuvan
   * siirron ja siirrossa käännettävien nappuloiden rivien ja sarakkeiden
   * indeksit takaisin pelilaudan i-j-koordinaatteihin.
   * Diagonaalin indeksistä voi päätellä sen sijainnin laudalla:
   * Ensin kerättiin diagonaalit nurkasta [pituus-1,0] ylöspäin eli rivejä
   * pitkin, sitten samasta nurkasta oikealle eli sarakkeita pitkin.
   * @param {Siirto} siirto
   * @param {number} k - Diagonaalin indeksi nousevien diagonaalien taulukossa.
   * @param {number} lkm - Diagonaalirivien lukumäärä.
   * @returns {Siirto} Siirto, jonka indeksit ja sarakkeet ovat nyt luettavissa
   * suoraan pelilaudan i-j-koordinaatteina.
   */
  muunnaNousevanDiagonaalinIndeksit(siirto, k, lkm, laudanPituus) {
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

  /**
   * Merkitsee pelilaudalle sallittujen siirtojen ruudut.
   * @param {Array<Siirto>} sallitutSiirrot
   * @param {Ruudut} ruudut
   * @returns {Ruudut} Pelilauta, johon on merkitty sallitut siirrot.
   */
  merkitseSallitutRuudut(sallitutSiirrot, ruudut) {
    const ruudutUudet = this.kopioiMatriisi(ruudut);

    const sallittu = 3;
    for (let siirto of sallitutSiirrot) {
      ruudutUudet[siirto.rivi][siirto.sarake] = sallittu;
    }
    return ruudutUudet;
  }

  /**
   * Muuttaa pelilaudan sallittujen siirtojen ruudut tyhjiksi ruuduiksi.
   * @param {Ruudut} ruudut
   * @returns {ruudut} Pelilauta, jossa sallitut ruudut on muutettu tyhjiksi.
   */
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

  /**
   * Palauttaa pelaajan pelilaudalla olevien nappuloiden lukumäärän.
   * @param {number} pelaaja - 1: mustat, 2: valkoiset.
   * @param {Ruudut} ruudut
   * @returns {number}
   */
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

  /**
   * Palauttaa vapaiden ruutujen lukumäärän pelilaudalla.
   * @param {Ruudut} ruudut
   * @returns {number}
   */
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

  /**
   * Palauttaa kopion kaksiulotteisesta (primitiivi)matriisista.
   * @param {Array<Array<any>>} matriisi
   */
  kopioiMatriisi(matriisi) {
    const uusiMatriisi = [];
    for (let rivi of matriisi) {
      uusiMatriisi.push(Array.from(rivi));
    }
    return uusiMatriisi;
  }

  /**
   * Käsittelee ruutujen dragenter-tapahtuman, eli tallentaa tilaan listan
   * käännettävistä nappuloista, jos tähän ruutuun tehtäisiin siirto.
   * @param {Object} event - Ruudun dragenter-tapahtuma.
   * @param {number} merkinta - 0: tyhjä, 1: musta nappula, 2: valkoinen
   * nappula, 3: sallittu siirto.
   * @param {?Object} [ruutu] - touchmove-tapahtumasta tuleva div-elementti.
   */
  kasitteleDragEnter(event, merkinta, ruutu) {
    if (merkinta !== 3) {
      this.setState({ kaannettavat: [] });
      return;
    }
    const kohde = ruutu ? ruutu : event.target;
    const id = kohde.id; // muotoa r12s5
    const rIndeksi = id.indexOf('r') + 1;
    const sIndeksi = id.indexOf('s') + 1;
    const riviStr = id.substring(rIndeksi, sIndeksi);
    const rivi = parseInt(riviStr);
    const sarakeStr = id.substring(sIndeksi);
    const sarake = parseInt(sarakeStr);

    const sallitutSiirrot = this.state.sallitutSiirrot;
    const kaannettavat = this.annaKaannettavat(rivi, sarake, sallitutSiirrot);
    this.setState({ kaannettavat: kaannettavat });
  }

  /**
   * Palauttaa listan ruutuun tehtävän siirron käännettävistä ruuduista.
   * @param {number} rivi - Pelilaudan rivi, johon siirto tehtäisiin.
   * @param {number} sarake - Pelilaudan sarake, johon siirto tehtäisiin.
   * @param {Array<Siirto>} siirrot - Lista sallituista siirroista.
   * @returns {Array<Kaannettava>}
   */
  annaKaannettavat(rivi, sarake, siirrot) {
    const kaannettavat = [];
    for (let siirto of siirrot) {
      if (siirto.rivi === rivi && siirto.sarake === sarake) {
        for (let kaanto of siirto.kaannettavat) {
          kaannettavat.push(kaanto);
        }
      }
    }
    return kaannettavat;
  }

  /**
   * Käsittelee touchstart-tapahtuman
   * @param {Object} event
   */
  kasitteleTouchStart(event) {
    this.paivitaKosketus(event);
  }

  /**
   * Päivittää ohjelman tilan kosketustapahtumissa.
   * @param {Object} event - Ruudun touchstart- tai touchmove-tapahtuma.
   */
  paivitaKosketus(event) {
    // Koska kosketustapahtumissa välittyy vain elementti josta kosketus alkoi,
    // niin tällä hetkellä kosketuksen alla oleva elementti on haettava sivulta
    // koordinaattiensa perusteella.
    const x = event.touches[0].pageX;
    const y = event.touches[0].pageY;
    let kohde = document.elementFromPoint(x, y);
    if (kohde == null || kohde.id[0] !== 'r') {
      this.setState({
        kaannettavat: [],
        kosketusX: x,
        kosketusY: y,
      });
      return;
    } else {
      // Ollaan ruudun päällä.
      this.setState({ kosketusX: x, kosketusY: y });
      const merkinta = +kohde.dataset.merkinta;
      this.kasitteleDragEnter(event, merkinta, kohde);
    }
  }

  /**
   * Käsittelee ruutujen touchmove-tapahtuman.
   * @param {Object} event
   */
  kasitteleTouchMove(event) {
    this.paivitaKosketus(event);
  }

  kasitteleTouchEnd(event) {
    // Koska kosketustapahtumissa välittyy vain elementti josta kosketus alkoi,
    // niin elementti, johon kosketus päättyy on haettava sivulta
    // koordinaattiensa perusteella.
    this.setState({ kaannettavat: [] });
    const x = this.state.kosketusX;
    const y = this.state.kosketusY;
    const kohde = document.elementFromPoint(x, y);
    // Ainoastaan ruutuun saa pudottaa, ja niiden id on muotoa 'r2s9'
    if (kohde == null || kohde.id[0] !== 'r') {
      return;
    }
    const rivi = +kohde.dataset.rivi;
    const sarake = +kohde.dataset.sarake;
    const pelaaja = this.state.vuorossa;
    this.kasitteleDrop(event, rivi, sarake, pelaaja);
  }

  /**
   * Päivittää pelin tilan kun pelilaudan sallittuun ruutuun pudotetaan
   * pelaajan siirron nappula.
   * @param {Object} event - Ruutuun tehtävä drop-tapahtuma.
   * @param {number} rivi - Kohderuudun rivi pelilaudalla.
   * @param {number} sarake - Kohderuudun sarake pelilaudalla.
   * @param {number} pelaaja - Vuorossa oleva pelaaja. 1: mustat, 2: valkoiset.
   */
  kasitteleDrop(event, rivi, sarake, pelaaja) {
    const ruudut = this.state.ruudut;
    const merkinta = ruudut[rivi][sarake];
    const sallittu = 3;
    if (merkinta !== sallittu) {
      return;
    }
    //const pelaaja = event.pelaaja;
    if (pelaaja !== 1 && pelaaja !== 2) {
      return; // tapahtui virheellinen drop, esimerkiksi tekstiä.
    }
    const uusiTila = this.annaUusiTila(rivi, sarake, pelaaja, this.state);
    let tuplaVuoronTila;
    if (0 < uusiTila.skipattujaVuoroja) {
      tuplaVuoronTila = this.annaUusiTila(rivi, sarake, pelaaja, uusiTila);
      tuplaVuoronTila.vuoroSkipattiin = true;
    } else {
      tuplaVuoronTila = uusiTila;
      tuplaVuoronTila.vuoroSkipattiin = false;
    }
    tuplaVuoronTila.skipattujaVuoroja = 0;
    this.setState(tuplaVuoronTila);
  }

  /**
   * @typedef {Object} Tila
   * @property {Ruudut} ruudut - Pelilauta kun mahdolliset siirrot on merkitty.
   * @property {number} lkm1 - Mustien nappuloiden lukumäärä laudalla.
   * @property {number} lkm2 - Valkoisten nappuloiden lukumäärä laudalla.
   * @property {number} vapaitaRuutuja - Tyhjien ruutujen lukumäärä laudalla.
   * @property {number} vuorossa - 1: mustat, 2: valkoiset.
   * @property {Array<Siirto>} sallitutSiirrot - Seuraavan vuoron sallitut
   * siirrot.
   * @property {Array<Kaannettava>} kaannettavat - Siirrossa käännettävät
   * vastustajan nappulat.
   * @property {?number} voittaja - Kumpi pelaaja on voittanut, vai kumpikaan.
   * @property {number} skipattujaVuoroja - Montako vuoroa on jätetty peräkkäin
   * @property {boolean} [vuoroSkipattiin] - Hypättiinkö edellisen vuoron yli.
   * väliin.
   */

  /**
   * Palauttaa pelin uuden tilan, kun siirto tehdään.
   * @param {number} rivi - Laudan rivi, johon tehtiin siirto.
   * @param {number} sarake - Laudan sarake, johon tehtiin siirto.
   * @param {number} pelaaja - 1: mustat, 2: valkoiset.
   * @param {Tila} tila - Pelin tila ennen siirtoa.
   * @returns {Tila} Pelin tila siirron jälkeen.
   */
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

    const peliPaattyy =
      vapaitaRuutujaUusi === 0 ||
      skipattujaVuorojaUusi === 2 ||
      (this.state.vuoroSkipattiin && eiMahdollisiaSiirtoja);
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
      lkm1: lkm1Korjattu,
      lkm2: lkm2Korjattu,
      vapaitaRuutuja: vapaitaRuutujaUusi,
      vuorossa: seuraavaPelaajaOikeasti,
      skipattujaVuoroja: skipattujaVuorojaUusi,
      sallitutSiirrot: sallitutSiirrotUusi,
      kaannettavat: [],
      voittaja: voittaja,
    };
    return uusiTila;
  }

  /**
   * Palauttaa pelilaudan tilanteen, kun sallittuun ruutuun tehdyn siirron
   * käännettävät vastustajan nappulat on käännetty.
   * @param {number} rivi - Pelilaudan rivi, johon siirto tehtiin.
   * @param {number} sarake - Pelilaudan sarake, johon siirto tehtiin.
   * @param {number} pelaaja - 1: mustat, 2: valkoiset.
   * @param {Array<Siirto>} sallitutSiirrot
   * @param {Ruudut} ruudut
   * @returns {Ruudut} Pelilauta, kun siirron valtaamat nappulat on käännetty.
   */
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

  /**
   * Laskee kumpi pelaaja voitti, vai tuliko tasapeli:
   *    - 0: tuli tasapeli
   *    - 1: mustilla pelaava voitti
   *    - 2: valkoisilla pelaava voitti
   * @param {number} lkm1 - Mustien nappuloiden lukumäärä pelilaudalla.
   * @param {number} lkm2 - Valkoisten nappuloiden lukumäärä pelilaudalla.
   */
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
      <div
        id="div-pelialue"
        // Jos halutaan että touch toimii koko pelialueella eikä vain laudalla.
        /* onTouchMove={this.kasitteleTouchMove} // 
        onTouchEnd={this.kasitteleTouchEnd} */
      >
        <Tietoalue
          nimi1={this.props.nimi1}
          nimi2={this.props.nimi2}
          lkm1={this.state.lkm1}
          lkm2={this.state.lkm2}
          vuorossa={this.state.vuorossa}
          voittaja={this.state.voittaja}
          ruudunKoko={this.props.ruudunKoko}
          ikkunanLeveys={this.props.ikkunanLeveys}
          onTouchStart={this.kasitteleTouchStart}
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
            sallitutSiirrot={this.state.sallitutSiirrot}
            kaannettavat={this.state.kaannettavat}
            vuorossa={this.state.vuorossa}
            onDragEnter={this.kasitteleDragEnter}
            onDrop={this.kasitteleDrop}
            onTouchStart={this.kasitteleTouchStart}
            onTouchMove={this.kasitteleTouchMove}
            onTouchEnd={this.kasitteleTouchEnd}
          />
        </div>
      </div>
    );
    /* jshint ignore:end */
  }
}

/**
 * Komponentti pelaajien tiedoille ja raahausnappuloille.
 */
class Tietoalue extends React.Component {
  constructor(props) {
    super(props);
  }

  render() {
    return (
      /* jshint ignore:start */
      <div id="div-tietoalue">
        <PelaajanRaahausnappula
          nimi={this.props.nimi1}
          pelaaja={1}
          vuorossa={this.props.vuorossa}
          voittaja={this.props.voittaja}
          lkm={this.props.lkm1}
          ruudunKoko={this.props.ruudunKoko}
          ikkunanLeveys={this.props.ikkunanLeveys}
          onTouchStart={this.props.onTouchStart}
        />
        <Pistenaytto
          nimi1={this.props.nimi1}
          nimi2={this.props.nimi2}
          pisteet1={this.props.lkm1}
          pisteet2={this.props.lkm2}
          voittaja={this.props.voittaja}
        />
        <PelaajanRaahausnappula
          nimi={this.props.nimi2}
          pelaaja={2}
          vuorossa={this.props.vuorossa}
          voittaja={this.props.voittaja}
          lkm={this.props.lkm2}
          ruudunKoko={this.props.ruudunKoko}
          ikkunanLeveys={this.props.ikkunanLeveys}
          onTouchStart={this.props.onTouchStart}
        />
      </div>
      /* jshint ignore:end */
    );
  }
}

/**
 * Komponentti pelaajan nimelle ja raahausnappulalle.
 * @param {Object} props
 */
function PelaajanRaahausnappula(props) {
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
        onTouchStart={props.onTouchStart}
      />
    </div>
  );
  /* jshint ignore:end */
}

/**
 * Komponentti pelin pistenäytölle.
 * @param {Object} props
 */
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

/**
 * Komponentti raahattavalle pelaajan nappulalle.
 */
class NappulaDrag extends React.Component {
  constructor(props) {
    super(props);
    this.kasitteleDragStart = this.kasitteleDragStart.bind(this);
    this.kasitteleTouchStart = this.kasitteleTouchStart.bind(this);
  }

  /**
   * Käsittelee pelaajan nappulan dragstart-tapahtuman.
   * @param {Object} event
   */
  kasitteleDragStart(event) {
    event.dataTransfer.effectAllowed = 'all';
  }

  /**
   * Käsittelee pelaajan nappulan touchstart-tapahtuman.
   * @param {Object} event
   */
  kasitteleTouchStart(event) {
    this.props.onTouchStart(event);
  }

  render() {
    const onRaahattava = this.props.luokka === 'piilotettu' ? false : true;
    return (
      /* jshint ignore:start */
      <div
        className="div-nappula-drag"
        draggable={onRaahattava}
        onDragStart={this.kasitteleDragStart}
        onTouchStart={this.kasitteleTouchStart}
      >
        <Nappula {...this.props} />
      </div>
      /* jshint ignore:end */
    );
  }
}

/**
 * Komponentti nappulalle.
 * @param {Object} props
 */
function Nappula(props) {
  const ruudunKoko = parseInt(props.ruudunKoko);
  let luokka;
  if (props.onKaannettava) {
    luokka = 'circle-kaannettava';
  } else {
    luokka = props.pelaaja === 1 ? 'circle-pelaaja1' : 'circle-pelaaja2';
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

/**
 * Komponentti peliä selostavalle tekstille.
 */
class Selostusteksti extends React.Component {
  constructor(props) {
    super(props);
    this.annaSelostus = this.annaSelostus.bind(this);
    this.annaVuorossaTeksti = this.annaVuorossaTeksti.bind(this);
    this.annaVoittajaTeksti = this.annaVoittajaTeksti.bind(this);
  }

  /**
   * Palauttaa pelin tilannetta koskevan selostustekstin.
   * @param {number} vuorossa - 1: mustat, 2: valkoiset.
   * @param {boolean} vuoroSkipattiin - Jätettiinkö äsken yksi vuoro väliin.
   * @param {?number} voittaja - Kumpi voitti, vai voittiko kumpikaan.
   * @returns {string}
   */
  annaSelostus(vuorossa, vuoroSkipattiin, voittaja) {
    const selostus =
      voittaja === null
        ? this.annaVuorossaTeksti(vuorossa, vuoroSkipattiin)
        : this.annaVoittajaTeksti(voittaja);
    return selostus;
  }

  /**
   * Palauttaa tekstin siitä, kumpi pelaaja on seuraavaksi vuorossa.
   * @param {number} vuorossa - 1: mustat, 2: valkoiset.
   * @param {boolean} vuoroSkipattiin - Jätettiinkö äsken yksi vuoro väliin.
   * @returns {string}
   */
  annaVuorossaTeksti(vuorossa, vuoroSkipattiin) {
    const nimi = this.props['nimi' + vuorossa];
    const teksti = vuoroSkipattiin
      ? 'Ei sallittuja siirtoja, ' + nimi + ' jatkaa'
      : 'Vuorossa: ' + nimi;
    return teksti;
  }

  /**
   * Palauttaa tekstin siitä, kumpi pelaaja voitti, vai tuliko tasapeli.
   * @param {number} voittaja - Kumpi voitti, vai voittiko kumpikaan.
   * @returns {string}
   */
  annaVoittajaTeksti(voittaja) {
    if (0 < voittaja) {
      let voittajanNimi = this.props['nimi' + voittaja];
      return voittajanNimi + ' voitti!';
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

/**
 * Komponentti pelilaudalle ruutuineen ja nappuloineen.
 */
class Lauta extends React.Component {
  /**
   * Palauttaa, kuuluuko ruutu siirron valtaamiin nappuloihin.
   * @param {number} i - Nappulan ruudun rivi pelilaudalla.
   * @param {number} j - Nappulan ruudun sarake pelilaudalla.
   * @param {Array<Kaannettava>} kaannettavat - Siirrossa käännettävät nappulat.
   * @returns {boolean}
   */
  onkoRuutuKaannettava(i, j, kaannettavat) {
    let onKaannettava = false;
    for (let valtaus of kaannettavat) {
      if (valtaus.i == i && valtaus.j == j) {
        onKaannettava = true;
        break;
      }
    }
    return onKaannettava;
  }

  render() {
    const ruudut = [];
    const laudanKoko = this.props.laudanKoko;
    const ruudunKoko = this.props.ruudunKoko;
    for (let i = 0; i < laudanKoko; i++) {
      for (let j = 0; j < laudanKoko; j++) {
        const onKaannettava = this.onkoRuutuKaannettava(
          i,
          j,
          this.props.kaannettavat
        );
        /* jshint ignore:start */
        const ruutu = (
          <Ruutu
            key={'r' + i + 's' + j}
            rivi={i}
            sarake={j}
            koko={ruudunKoko}
            merkinta={this.props.ruudut[i][j]}
            onKaannettava={onKaannettava}
            vuorossa={this.props.vuorossa}
            onDragEnter={this.props.onDragEnter}
            onDrop={this.props.onDrop}
            onTouchStart={this.props.onTouchStart}
            onTouchMove={this.props.onTouchMove}
            onTouchEnd={this.props.onTouchEnd}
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

/**
 * Komponentti pelilaudan ruudulle nappuloineen.
 */
class Ruutu extends React.Component {
  constructor(props) {
    super(props);
    this.state = { onKaannettava: this.props.onKaannettava };
    this.kasitteleDragEnter = this.kasitteleDragEnter.bind(this);
    this.kasitteleDragOver = this.kasitteleDragOver.bind(this);
    this.kasitteleDrop = this.kasitteleDrop.bind(this);
    this.kasitteleTouchStart = this.kasitteleTouchStart.bind(this);
    this.kasitteleTouchMove = this.kasitteleTouchMove.bind(this);
    this.kasitteleTouchEnd = this.kasitteleTouchEnd.bind(this);
  }

  /**
   * Käsittelee ruudun dragenter-tapahtuman.
   * @param {Object} event
   */
  kasitteleDragEnter(event) {
    // Liitetään tapahtumaan tieto siitä, millaiseen ruutuun saavuttiin.
    const merkinta = this.props.merkinta;
    this.props.onDragEnter(event, merkinta);
  }

  /**
   * Käsittelee ruudun dragover-tapahtuman.
   * @param {Object} event
   */
  kasitteleDragOver(event) {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'copy';
  }

  /**
   * Käsittelee ruudun drop-tapahtuman.
   * @param {Object} event
   * @param {number} rivi - Ruudun rivi pelilaudalla.
   * @param {number} sarake - Ruudun sarake pelilaudalla.
   */
  kasitteleDrop(event) {
    event.preventDefault();
    const rivi = this.props.rivi;
    const sarake = this.props.sarake;
    const pelaaja = this.props.vuorossa;
    this.props.onDrop(event, rivi, sarake, pelaaja);
  }

  /**
   * Käsittelee ruudun touchstart-tapahtuman.
   * @param {Object} event
   */
  kasitteleTouchStart(event) {
    this.props.onTouchStart(event);
  }

  /**
   * Käsittelee ruudun touchmove-tapahtuman.
   * @param {Object} event
   */
  kasitteleTouchMove(event) {
    this.props.onTouchMove(event);
  }
  /**
   *
   * Käsittelee ruudun touchend-tapahtuman.
   * @param {Object} event
   */
  kasitteleTouchEnd(event) {
    event.preventDefault();
    this.props.onTouchEnd(event);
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
          onKaannettava={this.props.onKaannettava}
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
        data-merkinta={this.props.merkinta}
        data-rivi={this.props.rivi}
        data-sarake={this.props.sarake}
        style={dimensiot}
        className={'ruutu' + luokkaSallittu}
        onDragEnter={this.kasitteleDragEnter}
        onDragOver={this.kasitteleDragOver}
        onDrop={this.kasitteleDrop}
        onTouchStart={this.kasitteleTouchStart}
        onTouchMove={this.kasitteleTouchMove}
        onTouchEnd={this.kasitteleTouchEnd}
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

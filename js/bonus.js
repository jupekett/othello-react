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
 *    - Sallitut siirtoruudut korostetaan laudalla
 *    - Nappulan pudotus on sallittua vain sääntöjen mukaisiin ruutuihin.
 *    - Sääntöjen oltava wikipedian sivun mukaiset (https://fi.wikipedia.org/wiki/Othello_(lautapeli) )
 *    % Pelin päätyttyä voittajan nimi ja nappuloiden määrä korostetaan.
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
      nimi1: 'Pinja',
      nimi2: 'Pekka',
      laudanKoko: 6, // ruutua per laudan sivu
      ruudunKoko: '80', //pikseliä
      // TODO ruudun koon asettaminen suhteessa ikkunan ja laudan dimensioihin!
    };

    this.kasitteleLomakeChange = this.kasitteleLomakeChange.bind(this);
    this.kasitteleSubmit = this.kasitteleSubmit.bind(this);
  }

  kasitteleLomakeChange(event) {
    let kohdeInput = event.target;

    kohdeInput.setCustomValidity('');

    switch (kohdeInput.type) {
      case 'range': {
        this.setState({ laudanKoko: +kohdeInput.value });
        break;
      }
      case 'text': {
        this.setState({ [kohdeInput.id]: kohdeInput.value });
      }
    }
  }

  kasitteleSubmit(event) {
    event.preventDefault();
    this.setState({ nakyma: 'peli' });
  }

  render() {
    /* jshint ignore:start */

    let nakyma =
      this.state.nakyma === 'asetukset' ? (
        <Asetukset
          nimi1={this.state.nimi1}
          nimi2={this.state.nimi2}
          laudanKoko={this.state.laudanKoko}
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
      <React.Fragment>
        <h1 id="h1-paaotsikko">Othello</h1>
        {nakyma}
      </React.Fragment>
    );
    /* jshint ignore:end */
  }
}

class Asetukset extends React.Component {
  constructor(props) {
    super(props);
    this.kasitteleChange = this.kasitteleChange.bind(this);
    this.kasitteleSubmit = this.kasitteleSubmit.bind(this);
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
          required
          onChange={this.kasitteleChange}
        />
        <label htmlFor="nimi2">Pelaajan 2 nimi:</label>
        <input
          type="text"
          id="nimi2"
          value={this.props.nimi2}
          required
          onChange={this.kasitteleChange}
        />
        <label htmlFor="laudanKoko">Pelilaudan koko: </label>
        <input
          onChange={this.kasitteleChange}
          type="range"
          min="4"
          max="16"
          value={this.props.laudanKoko}
          required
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

    let ruudutAlku = this.annaAloitusAsetelma(props.laudanKoko);
    let vuorossaAlku = 1;
    let sallitutSiirrotAlku = this.keraaSallitutSiirrot(
      vuorossaAlku,
      ruudutAlku
    );

    let merkitytRuudutAlku = this.merkitseSallitutRuudut(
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

    this.keraaSallitutSiirrot = this.keraaSallitutSiirrot.bind(this);
    this.annaKaikkienRivienSiirrot = this.annaKaikkienRivienSiirrot.bind(this);
    this.annaKaikkienSarakkeidenSiirrot = this.annaKaikkienSarakkeidenSiirrot.bind(
      this
    );

    this.annaIlmoitus = this.annaIlmoitus.bind(this);
    this.laskeVoittaja = this.laskeVoittaja.bind(this);
    this.annaVoittajaTeksti = this.annaVoittajaTeksti.bind(this);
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

  keraaSallitutSiirrot(pelaaja, ruudut) {
    let tyhja = 0;
    let vastus = pelaaja === 1 ? 2 : 1;

    let regexpit = [];
    // Jos saavutaan oman ja vihollisten nappien jälkeen tyhjään (/1,[2,]+0/)
    let regexStr1 = '' + pelaaja + ',[' + vastus + ',]+' + tyhja;
    regexpit.push(new RegExp(regexStr1, 'g'));

    // Jos aiemmin oli tyhjä, johon olisi voitu tehdä siirto (/0,[2,]+1/)
    let regexStr2 = '' + tyhja + ',[' + vastus + ',]+' + pelaaja;
    regexpit.push(new RegExp(regexStr2, 'g'));

    let ruudutUusi = this.kopioiMatriisi(ruudut);
    let sallitutSiirrot = [];

    let sallitutRiviSiirrot = this.annaKaikkienRivienSiirrot(
      ruudutUusi,
      regexpit
    );
    for (let siirto of sallitutRiviSiirrot) {
      sallitutSiirrot.push(siirto);
    }
    // TODO muuta myös keraaSarakeSiirrot -->
    let sallitutSarakeSiirrot = this.annaKaikkienSarakkeidenSiirrot(
      pelaaja,
      ruudutUusi
    );
    for (let siirto of sallitutSarakeSiirrot) {
      sallitutSiirrot.push(siirto);
    }
    return sallitutSiirrot;
  }

  annaKaikkienRivienSiirrot(ruudut, regexpit) {
    let ruudutUusi = this.kopioiMatriisi(ruudut);
    let siirrot = [];

    for (let i = 0; i < ruudutUusi.length; i++) {
      for (let re of regexpit) {
        let rivinSiirrot = this.annaRivinSiirrot(ruudutUusi, i, re);
        for (let siirto of rivinSiirrot) {
          siirrot.push(siirto);
        }
      }
    }
    return siirrot;
  }

  annaRivinSiirrot(ruudut, i, regex) {
    let riviStr = ruudut[i].toString();
    let siirrot = [];
    let osumat;
    while ((osumat = regex.exec(riviStr)) !== null) {
      let hahmo = osumat[0];
      let jHahmo = parseInt(osumat.index / 2); // joka toinen merkki on pilkku
      let kaannettavanEtaisyys = Math.floor(hahmo.length / 2);
      let kaannettavat = [];
      while (--kaannettavanEtaisyys) {
        let jKaannettava = jHahmo + kaannettavanEtaisyys;
        kaannettavat.push({ i: i, j: jKaannettava });
      }
      let tyhjanEtaisyys = Math.floor(hahmo.indexOf('0') / 2);
      let jSiirto = jHahmo + tyhjanEtaisyys;
      siirrot.push({
        rivi: i,
        sarake: jSiirto,
        kaannettavat: kaannettavat,
      });
    }
    return siirrot;
  }

  annaKaikkienSarakkeidenSiirrot(pelaaja, ruudut) {
    let tyhja = 0;
    let vastus = pelaaja === 1 ? 2 : 1;

    let sallitutSiirrot = [];

    // Tapaus 1: Jos saavutaan oman ja vihollisten nappien jälkeen tyhjään.
    let regexStr1 = '' + pelaaja + ',[' + vastus + ',]+' + tyhja; // '1,[2,]+0'
    let re1 = new RegExp(regexStr1, 'g');

    // Tapaus 2: Jos aiemmin oli tyhjä, johon olisi voitu tehdä siirto.
    let regexStr2 = '' + tyhja + ',[' + vastus + ',]+' + pelaaja; // '0,[2,]+1'
    let re2 = new RegExp(regexStr2, 'g');

    let uudetRuudut = this.kopioiMatriisi(ruudut);

    for (let j = 0; j < uudetRuudut.length; j++) {
      let sarake = this.annaSarakeMatriisista(j, uudetRuudut);
      let sarakeStr = sarake.toString();
      // Tapauksen 1 käsittely
      let tulokset1;
      while ((tulokset1 = re1.exec(sarakeStr)) !== null) {
        let iAlku = parseInt(tulokset1.index / 2); // string-rivillä joka toinen merkki on pilkku
        let pituus = Math.floor(tulokset1[0].length / 2);
        let i = iAlku + pituus;

        let kaannettavat = [];
        while (--pituus) {
          let iKaannettava = i - pituus;
          kaannettavat.push({ i: iKaannettava, j: j });
        }

        sallitutSiirrot.push({
          rivi: i,
          sarake: j,
          kaannettavat: kaannettavat,
        });
      }
      // Tapauksen 2 käsittely
      let tulokset2;
      while ((tulokset2 = re2.exec(sarakeStr)) !== null) {
        let i = parseInt(tulokset2.index / 2); // string-rivillä joka toinen merkki on pilkku
        let pituus = Math.floor(tulokset2[0].length / 2);

        let kaannettavat = [];
        while (--pituus) {
          let iKaannettava = i + pituus;
          kaannettavat.push({ i: iKaannettava, j: j });
        }
        sallitutSiirrot.push({
          rivi: i,
          sarake: j,
          kaannettavat: kaannettavat,
        });
      }
    }
    return sallitutSiirrot;
  }

  annaSarakeMatriisista(j, matriisi) {
    let sarake = [];
    for (let i = 0; i < matriisi.length; i++) {
      sarake.push(matriisi[i][j]);
    }
    return sarake;
  }

  merkitseSallitutRuudut(sallitutSiirrot, ruudut) {
    let ruudutUudet = this.kopioiMatriisi(ruudut);
    ruudutUudet = this.nollaaSallitutRuudut(ruudutUudet);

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

  kasitteleDragStart(event) {
    console.log('raahataan ' + event.target + ' nappula...');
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
    ruudutUusi[rivi][sarake] = +pelaaja;

    ruudutUusi = this.kaannaVallatutNappulat(
      rivi,
      sarake,
      pelaaja,
      this.state.sallitutSiirrot,
      ruudutUusi
    );

    let seuraavaPelaaja = pelaaja === 1 ? 2 : 1;
    let sallitutSiirrotUusi = this.keraaSallitutSiirrot(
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
    if (
      this.state.vapaitaRuutuja === 0 ||
      this.state.sallitutSiirrot.length === 0
    ) {
      let voittaja = this.laskeVoittaja();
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

  laskeVoittaja() {
    let lkm1 = this.state.lkm1;
    let lkm2 = this.state.lkm2;
    if (lkm1 < lkm2) {
      return 2;
    } else if (lkm2 < lkm1) {
      return 1;
    } else {
      return 0;
    }
  }

  annaIlmoitus(voittaja) {
    let ilmoitus;
    if (voittaja === null) {
      let vuorossaOlevanNimi = this.props['nimi' + this.state.vuorossa];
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
    let ilmoitus = this.annaIlmoitus(this.state.voittaja);
    /* jshint ignore:start */
    return (
      <div id="div-pelialue">
        <h3 id="ilmoitus">{ilmoitus}</h3>
        <div id="div-tiedot-ja-lauta">
          <PelaajanTiedot
            nimi={this.props.nimi1}
            pelaaja="1"
            vuorossa={this.state.vuorossa}
            voittaja={this.state.voittaja}
            lkm={this.state.lkm1}
            ruudunKoko={this.props.ruudunKoko}
            onDragStart={this.kasitteleDragStart}
          />
          <Lauta
            laudanKoko={this.props.laudanKoko}
            ruudunKoko={this.props.ruudunKoko}
            ruudut={this.state.ruudut}
            onDrop={this.kasitteleDrop}
          />
          <PelaajanTiedot
            nimi={this.props.nimi2}
            pelaaja="2"
            vuorossa={this.state.vuorossa}
            lkm={this.state.lkm2}
            ruudunKoko={this.props.ruudunKoko}
            onDragStart={this.kasitteleDragStart}
          />
        </div>
      </div>
    );
    /* jshint ignore:end */
  }
}

function PelaajanTiedot(props) {
  /* jshint ignore:start */
  let tamanPelaajanVuoro = props.pelaaja == props.vuorossa;
  let raahausNappula = tamanPelaajanVuoro ? (
    <NappulaDrag
      pelaaja={props.pelaaja}
      ruudunKoko={props.ruudunKoko}
      onDragStart={props.onDragStart}
    />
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
    <div className="div-pelaajan-tiedot">
      <p className={korostus}>
        {props.nimi} - {varitTeksti}
      </p>
      <p className={korostus}>Nappuloita laudalla: {props.lkm}</p>
      {raahausNappula}
    </div>
  );
  /* jshint ignore:end */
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
      <div draggable="true" onDragStart={this.kasitteleDragStart || null}>
        <Nappula {...this.props} />
      </div>
      /* jshint ignore:end */
    );
  }
}

function Nappula(props) {
  let ruudunKoko = props.ruudunKoko;
  let r = ruudunKoko * 0.45;
  let vari = props.pelaaja == '1' ? 'black' : 'white';

  return (
    /* jshint ignore:start */
    <svg
      version="1.1"
      baseProfile="full"
      width={ruudunKoko}
      height={ruudunKoko}
      xmlns="http://www.w3.org/2000/svg"
    >
      <circle cx={ruudunKoko * 0.5} cy={ruudunKoko * 0.5} r={r} fill={vari} />
    </svg>
    /* jshint ignore:end */
  );
}

function Lauta(props) {
  let ruudut = [];
  let laudanKoko = props.laudanKoko;
  let ruudunKoko = props.ruudunKoko;
  for (let i = 0; i < laudanKoko; i++) {
    for (let j = 0; j < laudanKoko; j++) {
      /* jshint ignore:start */
      let ruutu = (
        <Ruutu
          key={'' + i + j}
          rivi={i}
          sarake={j}
          koko={ruudunKoko}
          merkinta={props.ruudut[i][j]}
          onDrop={props.onDrop}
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
        gridTemplateColumns: 'repeat(' + laudanKoko + ', ' + ruudunKoko + 'px)',
      }}
    >
      {ruudut}
    </div>
    /* jshint ignore:end */
  );
}

class Ruutu extends React.Component {
  constructor(props) {
    super(props);

    this.kasitteleDragOver = this.kasitteleDragOver.bind(this);
    this.kasitteleDrop = this.kasitteleDrop.bind(this);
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
        <Nappula pelaaja={this.props.merkinta} ruudunKoko={ruudunKoko} />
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

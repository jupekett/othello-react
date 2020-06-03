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
 *    - Molemmille pelaajille annettava nimi
 *    - Nimi ei saa olla pelkkää whitespacea (oma)
 *    - Pelaajien nimien oltava erit (oma)
 *    % Asetukset eivät saa näkyä pelin aikana.
 * - Pelinäkymä
 *    % Pelaajien nimet laudan vieressä
 *    % Nimien yhteydessä pelaajan laudalla olevien nappuloiden lukumäärä.
 *    - Pelinappulat siirretään laudalle drag & dropilla
 *    - Sallitut siirtoruudut korostetaan laudalla
 *    - Nappulan pudotus on sallittua vain sääntöjen mukaisiin ruutuihin.
 *    - Sääntöjen oltava wikipedian sivun mukaiset
 *    - Pelin päätyttyä voittajan nimi ja nappuloiden määrä korostetaan.
 * - Tyyli
 *    - Pelilaudan on hyödynnettävä koko selainikkunan vapaa tila (!!!), mutta
 *      säilytettävä pelialueen suhteet järkevinä!
 *    - Sovelluksen oltava responsiivinen: toimittava myös kännykällä.
 */
class App extends React.Component {
  constructor(props) {
    super(props);

    this.state = {
      nakyma: 'peli',
      nimi1: 'Pinja',
      nimi2: 'Pekka',
      laudanKoko: 4, // ruutua per sivu
      ruudunKoko: '60', //pikseliä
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
        this.setState({ laudanKoko: kohdeInput.value });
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

    let nakyma = // TODO muuta IF-ELSEksi jos tarvitset 3 näkymää.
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

    let ruudutAlku = [];
    for (let i = 0; i < props.laudanKoko; i++) {
      ruudutAlku.push(Array(props.laudanKoko).fill(0));
    }

    this.state = {
      laudalla1: 0,
      laudalla2: 0,
      vapaitaRuutuja: props.laudanKoko * props.laudanKoko,
      vuoro: 1,
      ruudut: ruudutAlku,
    };

    this.kasitteleDragStart = this.kasitteleDragStart.bind(this);
    // this.kasitteleClick = this.kasitteleClick.bind(this);
    this.kopioiRuudut = this.kopioiRuudut.bind(this);
  }

  kopioiRuudut(ruudut) {
    let uudetRuudut = [];
    for (let rivi of ruudut) {
      uudetRuudut.push(Array.from(rivi));
    }
  }

  kasitteleDragStart(event) {
    console.log('raahataan ' + event.target + ' nappula...');
  }

  kasitteleDrop(event, rivi, sarake) {
    let pelaaja = event.dataTransfer.getData('pelaaja');

    // TODO this ei viittaa Peliin, vaan Ruutuun josta tapahtuma alkoi!
    let uudetRuudut = this.kopioiRuudut(this.state.ruudut); // ONGELMA ^
    uudetRuudut[rivi][sarake] = pelaaja;
    this.setState({ ruudut: uudetRuudut });
  }

  // kasitteleClick(event) {
  //   console.log('klikattiin ' + event.target + ' nappula...');
  // }

  render() {
    /* jshint ignore:start */
    return (
      <div id="pelialue">
        {/* TODO kenen vuoro, siirrettävät pelinappulat...*/}
        <PelaajanTiedot
          nimi={this.props.nimi1}
          pelaaja="1"
          laudalla={this.state.laudalla1}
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
          laudalla={this.state.laudalla2}
          ruudunKoko={this.props.ruudunKoko}
          onDragStart={this.kasitteleDragStart}
        />
      </div>
    );
    /* jshint ignore:end */
  }
}

function PelaajanTiedot(props) {
  let varitTeksti = props.pelaaja == '1' ? 'mustat' : 'valkoiset';
  return (
    /* jshint ignore:start */
    <div className="div-pelaajan-tiedot">
      <h2>
        {props.nimi} - {varitTeksti}
      </h2>
      <p>Nappuloita laudalla: {props.laudalla}</p>
      <NappulaDrag
        pelaaja={props.pelaaja}
        ruudunKoko={props.ruudunKoko}
        onDragStart={props.onDragStart}
      />
    </div>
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
          pelaaja={props.ruudut[i][j]}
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

    let nappula =
      this.props.pelaaja == '0' ? null : (
        <Nappula pelaaja={this.props.pelaaja} ruudunKoko={ruudunKoko} />
      );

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
        className="ruutu"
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

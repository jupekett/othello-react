/** @format
 * @author Juho Kettunen jupekett
 */

/* global React */
/* global ReactDOM */
"use strict";

/*
 * Original requirements for the assignment:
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
 * % Tyyli
 *    % Pelilaudan on hyödynnettävä koko selainikkunan vapaa tila,
 *      mutta säilytettävä pelialueen suhteet järkevinä!
 *    % Sovelluksen oltava responsiivinen: toimittava myös kännykällä.
 */

/**
 * Main component
 */
class App extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      view: "settings",
      name1: "",
      name2: "",
      boardSize: 8, // Ruutua per laudan sivu.
      squareSize: 80, // Pikseliä. Korvataan mounttaamisen jälkeen.
      windowWidth: 768, // Pikseliä. Korvataan mounttaamisen jälkeen.
    };
    this.handleSettingsClick = this.handleSettingsClick.bind(this);
    this.handleNameInputBlur = this.handleNameInputBlur.bind(this);
    this.handleFormChange = this.handleFormChange.bind(this);
    this.handleWindowResize = this.handleWindowResize.bind(this);
    this.handleSubmit = this.handleSubmit.bind(this);
  }

  componentDidMount() {
    this.handleWindowResize();
    window.addEventListener("resize", this.handleWindowResize);
  }

  componentWillUnmount() {
    window.removeEventListener("resize", this.handleWindowResize);
  }

  /**
   * @returns {number}
   */
  calculateSquareSize() {
    const windowWidth = this.getWindowWidth();
    const windowHeight = this.getWindowHeight();

    // Käytettävän korkeuden arvot on hardkoodattu, koska en keksinyt tapaa
    // päästä käsiksi lapsikomponentissa olevan div-elementin dimensioihin.
    // Mobiilinäkymän minimikorkeudessa on huomioitu mobiili-Chromen yläpalkki,
    // ja sivun tiiviimmät tyylit.
    const isSmallScreen = windowWidth <= 600;
    const infoAreaHeight = isSmallScreen ? 160 : 220;
    const usedHeight = windowHeight - infoAreaHeight;
    const maxHeight =
      usedHeight < infoAreaHeight
        ? infoAreaHeight
        : usedHeight;

    let boardWidth =
      windowWidth < maxHeight ? windowWidth : maxHeight;
    const squareSize = boardWidth / this.state.boardSize;
    return Math.floor(squareSize);
  }

  /**
   * @returns {number}
   */
  getWindowWidth() {
    return (
      window.innerWidth ||
      document.documentElement.clientWidth ||
      document.body.clientWidth
    );
  }

  /**
   * @returns {number}
   */
  getWindowHeight() {
    return (
      window.innerHeight ||
      document.documentElement.clientHeight ||
      document.body.clientHeight
    );
  }

  /**
   * @param {Object} event
   */
  handleSettingsClick(event) {
    this.setState({ view: "settings" });
  }

  /**
   * @param {Object} event
   */
  handleNameInputBlur(event) {
    const input = event.target;

    if (input.value.trim() === "") {
      input.setCustomValidity("Name cannot be empty");
      input.reportValidity();
    } else if (this.state.name1.trim() === this.state.name2.trim()) {
      input.setCustomValidity("Player names cannot be same");
      input.reportValidity();
    }
  }

  /**
   * @param {Object} event
   */
  handleFormChange(event) {
    const input = event.target;
    const sanitizationRegex = /[`"'\[\]\\\/]/;
    input.setCustomValidity("");

    switch (input.type) {
      case "range": {
        this.setState({ boardSize: +input.value });
        break;
      }
      case "text": {
        if (sanitizationRegex.test(input.value)) {
          input.setCustomValidity("Some symbols are not allowed");
          input.reportValidity();
        } else {
          this.setState({ [input.id]: input.value });
        }
      }
    }
  }

  handleWindowResize() {
    const squareSize = this.calculateSquareSize();
    const windowWidth = this.getWindowWidth();
    this.setState({
      squareSize: squareSize,
      windowWidth: windowWidth,
    });
  }

  /**
   * @param {Object} event
   */
  handleSubmit(event) {
    event.preventDefault();
    const squareSize = this.calculateSquareSize();
    this.setState({
      view: "game",
      name1: this.state.name1.trim(),
      name2: this.state.name2.trim(),
      squareSize: squareSize,
    });
  }

  render() {
    /* jshint ignore:start */
    const backgroundClass =
      this.state.view === "settings" ? "asetusten-tausta" : "pelin-tausta";
    const view =
      this.state.view === "settings" ? (
        <SettingsView
          name1={this.state.name1}
          name2={this.state.name2}
          boardSize={this.state.boardSize}
          onBlur={this.handleNameInputBlur}
          onChange={this.handleFormChange}
          onSubmit={this.handleSubmit}
        />
      ) : (
        <Game
          name1={this.state.name1}
          name2={this.state.name2}
          boardSize={this.state.boardSize}
          squareSize={this.state.squareSize}
          windowWidth={this.state.windowWidth}
        />
      );
    return (
      <div id="div-sivu" className={backgroundClass}>
        <HeaderRow
          view={this.state.view}
          onClick={this.handleSettingsClick}
        />
        {view}
      </div>
    );
    /* jshint ignore:end */
  }
}

class HeaderRow extends React.Component {
  constructor(props) {
    super(props);
    this.handleSettingsClick = this.handleSettingsClick.bind(this);
  }

  handleSettingsClick(event) {
    this.props.onClick(event);
  }

  render() {
    return (
      /* jshint ignore:start */
      <div id="div-otsikkorivi">
        <button
          id="button-asetukset"
          className={this.props.view === "settings" ? "piilotettu" : ""}
          onClick={this.handleSettingsClick}
        >
          Settings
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
class SettingsView extends React.Component {
  constructor(props) {
    super(props);
    this.handleBlur = this.handleBlur.bind(this);
    this.handleChange = this.handleChange.bind(this);
    this.handleSubmit = this.handleSubmit.bind(this);
  }

  /**
   * @param {Object} event
   */
  handleBlur(event) {
    this.props.onBlur(event);
  }

  /**
   * @param {Object} event
   */
  handleChange(event) {
    this.props.onChange(event);
  }

  /**
   * @param {Object} event
   */
  handleSubmit(event) {
    this.props.onSubmit(event);
  }

  render() {
    /* jshint ignore:start */
    return (
      <form action="" id="asetuslomake" onSubmit={this.handleSubmit}>
        <NameField
          player={1}
          value={this.props.name1}
          onBlur={this.handleBlur}
          onChange={this.handleChange}
        />
        <NameField
          player={2}
          value={this.props.name2}
          onBlur={this.handleBlur}
          onChange={this.handleChange}
        />
        <BoardSizeSlider
          min={4}
          max={16}
          step={2}
          value={this.props.boardSize}
          onChange={this.handleChange}
        />
        <input
          id="button-asetukset-submit"
          type="submit"
          form="asetuslomake"
          value="Begin game"
        />
      </form>
    );
    /* jshint ignore:end */
  }
}

class NameField extends React.Component {
  constructor(props) {
    super(props);
    this.handleBlur = this.handleBlur.bind(this);
    this.handleChange = this.handleChange.bind(this);
  }

  /**
   * @param {Object} event
   */
  handleBlur(event) {
    this.props.onBlur(event);
  }

  /**
   * @param {Object} event
   */
  handleChange(event) {
    this.props.onChange(event);
  }

  render() {
    return (
      /* jshint ignore:start */
      <div className="div-nimikentta">
        <label
          className="label-nimikentta"
          htmlFor={`name${this.props.player}`}
        >
          {`Player ${this.props.player} name:`}
        </label>
        <input
          type="text"
          className="input-text"
          id={`name${this.props.player}`}
          value={this.props.value}
          required
          onBlur={this.handleBlur}
          onChange={this.handleChange}
        />
      </div>
      /* jshint ignore:end */
    );
  }
}

class BoardSizeSlider extends React.Component {
  constructor(props) {
    super(props);
    this.handleChange = this.handleChange.bind(this);
  }

  /**
   * @param {Object} event
   */
  handleChange(event) {
    this.props.onChange(event);
  }

  render() {
    return (
      /* jshint ignore:start */
      <div className="div-slider">
        <label htmlFor="laudanKoko">Board size:</label>
        <p id="p-slider">{this.props.value + "x" + this.props.value}</p>
        <input
          type="range"
          min={this.props.min}
          max={this.props.max}
          step={this.props.step}
          value={this.props.value}
          required
          onChange={this.handleChange}
        />
      </div>
      /* jshint ignore:end */
    );
  }
}

/**
 * Logic for Othello game loop
 */
class Game extends React.Component {
  constructor(props) {
    super(props);
    const squaresGameStart = this.getStartingArrangement(props.boardSize);
    const firstPlayerToStart = 1;
    const legalMovesGameStart = this.calculateLegalMoves(
      firstPlayerToStart,
      squaresGameStart
    );
    const markedSquaresAtStart = this.markLegalSquares(
      legalMovesGameStart,
      squaresGameStart
    );
    this.state = {
      squares: markedSquaresAtStart,
      count1: 2,
      count2: 2,
      vacantSquares: props.boardSize * props.laudanKoko - 4,
      nextPlayer: firstPlayerToStart,
      skippedTurns: 0,
      turnWasSkipped: false,
      legalMoves: legalMovesGameStart,
      flippables: [],
      winner: null,
      touchX: 0,
      touchY: 0,
    };
    this.handleDragEnter = this.handleDragEnter.bind(this);
    this.handleDrop = this.handleDrop.bind(this);
    this.handleTouchStart = this.handleTouchStart.bind(this);
    this.handleTouchMove = this.handleTouchMove.bind(this);
    this.handleTouchEnd = this.handleTouchEnd.bind(this);
    this.updateTouch = this.updateTouch.bind(this);
    this.calculateWinner = this.calculateWinner.bind(this);
    this.flipConqueredDisks = this.flipConqueredDisks.bind(this);
    this.markLegalSquares = this.markLegalSquares.bind(this);
    this.clearLegalSquares = this.clearLegalSquares.bind(this);
    this.calculateLegalMoves = this.calculateLegalMoves.bind(this);
    this.calculateMovesForAllRows = this.calculateMovesForAllRows.bind(this);
    this.calculateMovesForAllColumns = this.calculateMovesForAllColumns.bind(
      this
    );
  }

  /**
   * Pelilaudan tilanne jollain ajanhetkellä. Ruutujen mahdolliset numerot:
   *  - 0: tyhjä ruutu
   *  - 1: ruudussa on musta nappula
   *  - 2: ruudussa on valkoinen nappula
   *  - 3: ruutuun on sallittua tehdä siirto
   * @typedef {Array<Array<number>>} Squares
   */

  /**
   * Palauttaa Othello-pelin aloitusasetelman.
   * @param {number} boardLengthInSquares
   * @returns {Squares}
   */
  getStartingArrangement(boardLengthInSquares) {
    const squares = [];
    for (let i = 0; i < boardLengthInSquares; i++) {
      squares.push(Array(boardLengthInSquares).fill(0));
    }
    const halfway = parseInt(boardLengthInSquares / 2);
    const indicesForDisks = [halfway - 1, halfway];
    for (let i1 of indicesForDisks) {
      for (let i2 of indicesForDisks) {
        squares[i1][i2] = 2 - Math.abs(i1 - i2); // alternate values
      }
    }
    /* Game situations for debugging */
    /* const squares6x6 = [
      [1, 0, 0, 0, 0, 1],
      [2, 1, 1, 1, 1, 1],
      [2, 1, 1, 1, 1, 2],
      [2, 1, 2, 1, 2, 2],
      [2, 2, 2, 2, 2, 2],
      [2, 2, 2, 2, 3, 3],
    ];
    return squares6x6; */

    return squares;
  }

  /**
   * Siirron seurauksena käännettävän nappulan sijainti pelilaudalla.
   * @typedef {Object} Flippable
   * @property {number} i - Nappulan rivi pelilaudalla.
   * @property {number} j - Nappulan sarake pelilaudalla.
   */

  /**
   * Pelaajan siirto: mihin ruutuun siirto kohdistuu, ja mistä ruuduista
   * vastustajan nappeja käännettäisiin.
   * @typedef {Object} Move
   * @property {number} row - Siirron rivi pelilaudalla.
   * @property {number} column - Siirron sarake pelilaudalla.
   * @property {Array<Flippable>} flippables - Siirron seurauksena
   * käännettävät vastustajan nappulat.
   */

  /**
   * Palauttaa sääntöjen mukaiset pelaajalle mahdolliset siirrot.
   * Tarkistetaan rivit, sarakkeet ja diagonaalit.
   * Mahdolliset siirtotilanteet:
   *   1) Pelaajan nappula --> 1..N kpl vastustajan nappuloita --> tyhjä ruutu.
   *   2) Tyhjä ruutu --> 1..N kpl vastustajan nappuloita --> pelaajan nappula.
   * @param {number} player - 1: mustat, 2: valkoiset.
   * @param {Squares} squares
   * @returns {Array<Move>} Pelaajan mahdolliset siirrot.
   */
  calculateLegalMoves(player, squares) {
    const empty = 0;
    const adversary = player === 1 ? 2 : 1;

    const regexes = [];
    const regexStr1 = `${player}[${adversary}]${empty}`;
    const regexStr2 = "" + empty + "[" + adversary + "]+" + player;
    regexes.push(new RegExp(regexStr1, "g"));
    regexes.push(new RegExp(regexStr2, "g"));

    const legalMoves = [];
    const rowMoves = this.calculateMovesForAllRows(squares, regexes);
    for (let move of rowMoves) {
      legalMoves.push(move);
    }
    const columnMoves = this.calculateMovesForAllColumns(squares, regexes);
    for (let move of columnMoves) {
      legalMoves.push(move);
    }
    const fallingDiagonalMoves = this.calculateFallingDiagonalMoves(
      squares,
      regexes
    );
    for (let move of fallingDiagonalMoves) {
      legalMoves.push(move);
    }
    const risingDiagonalMoves = this.calculateRisingDiagonalMoves(
      squares,
      regexes
    );
    for (let move of risingDiagonalMoves) {
      legalMoves.push(move);
    }
    return legalMoves;
  }

  /**
   * Laskee ja palauttaa säännöllisiä lausekkeita vastaavat siirrot
   * pelilaudan horisontaalisilta riveiltä.
   * @param {Squares} squares
   * @param {Array<RegExp>} regexes - Säännölliset lausekkeet kahdelle
   * erilaiselle mahdolliselle siirrolle.
   * @returns {Array<Move>}
   */
  calculateMovesForAllRows(squares, regexes) {
    const moves = [];
    for (let i = 0; i < squares.length; i++) {
      let row = squares[i];
      for (let re of regexes) {
        let rowMoves = this.calculateRowMoves(row, i, re);
        for (let move of rowMoves) {
          moves.push(move);
        }
      }
    }
    return moves;
  }

  /**
   * Palauttaa säännöllistä lauseketta vastaavat siirrot riviltä.
   * Toimii identtisesti kokonaislukutaulukoille, jotka kuvastavat
   * vaikkapa saraketta tai diagonaalista riviä.
   * @param {Array<number>} row - Tarkistettava pelilaudan rivi.
   * @param {number} i - Rivin indeksi pelilaudalla.
   * @param {RegExp} regex - Siirtotyypin säännöllinen lauseke.
   * @returns {Array<Move>}
   */
  calculateRowMoves(row, i, regex) {
    const rowStr = row.reduce((str, squareStatus) => str + squareStatus, "");
    const moves = [];
    let matches;
    while ((matches = regex.exec(rowStr)) !== null) {
      const pattern = matches[0];
      const jPattern = matches.index;
      let distanceToFlippable = pattern.length - 1;
      const flippables = [];
      while (--distanceToFlippable) {
        let jFlip = jPattern + distanceToFlippable;
        flippables.push({ i: i, j: jFlip });
      }
      const tyhjanEtaisyys = pattern.indexOf("0");
      const jMove = jPattern + tyhjanEtaisyys;
      moves.push({
        row: i,
        column: jMove,
        flippables: flippables,
      });
    }
    return moves;
  }

  /**
   * Palauttaa säännöllisiä lausekkeita vastaavat siirrot
   * pelilaudan vertikaalisilta sarakkeilta.
   * @param {Squares} squares
   * @param {Array<RegExp>} regexes - Säännölliset lausekkeet kahdelle
   * erilaiselle mahdolliselle siirrolle.
   * @returns {Array<Move>}
   */
  calculateMovesForAllColumns(squares, regexes) {
    const moves = [];
    for (let j = 0; j < squares.length; j++) {
      const column = this.getColumnFromMatrix(j, squares);
      for (let re of regexes) {
        const columnMoves = this.calculateRowMoves(column, j, re);
        for (let move of columnMoves) {
          move = this.swapMoveIndices(move);
          moves.push(move);
        }
      }
    }
    return moves;
  }

  /**
   * Palauttaa sarakkeen kaksiulotteisesta matriisista.
   * @param {number} j - Sarakkeen indeksi matriisissa.
   * @param {Array<Array<any>>} matrix
   * @returns {Array<any>}
   */
  getColumnFromMatrix(j, matrix) {
    const column = [];
    for (let i = 0; i < matrix.length; i++) {
      column.push(matrix[i][j]);
    }
    return column;
  }

  /**
   * Vaihtaa siirron rivin ja sarakkeen arvot päikseen ja siirrossa
   * käännettävien nappuloiden rivien ja sarakkeiden arvot päikseen.
   * @param {Move} move
   * @returns {Move}
   */
  swapMoveIndices(move) {
    const newFlippables = [];
    for (let flip of move.flippables) {
      const uusi = {
        i: flip.j,
        j: flip.i,
      };
      newFlippables.push(uusi);
    }
    const newMove = {
      row: move.column,
      column: move.row,
      flippables: newFlippables,
    };
    return newMove;
  }

  /**
   * Laskee ja palauttaa mahdolliset sääntöjen mukaiset siirrot
   * pelilaudan "vasemmalta oikealle laskevista" diagonaaleista.
   * @param {Squares} squares
   * @param {Array<RegExp>} regexes - Säännölliset lausekkeet kahdelle
   * erilaiselle luvalliselle siirrolle.
   * @returns {Array<Move>}
   */
  calculateFallingDiagonalMoves(squares, regexes) {
    const moves = [];
    const diagonals = this.getFallingDiagonalsAsMatrix(squares);
    const count = diagonals.length;
    for (let k = 0; k < diagonals.length; k++) {
      const diag = diagonals[k];
      for (let re of regexes) {
        const diagonalMoves = this.calculateRowMoves(diag, k, re);
        for (let move of diagonalMoves) {
          move = this.transformFallingDiagonalIndices(move, k, count);
          moves.push(move);
        }
      }
    }
    return moves;
  }

  /**
   * Palauttaa pelilaudan "vasemmalta oikealle laskevat" diagonaalit.
   * Nurkissa [0,pituus-1] ja [pituus-1,0] ei voi olla siirtoa -->
   * jätetään 2 indeksin väli. Aloitetaan siis vasemmasta ylänurkasta:
   * Ensin siitä alaspäin, sitten siitä oikealle.
   * @param {Squares} squares
   * @returns {Array<Array<number>>} Lista diagonaalisista riveistä.
   */
  getFallingDiagonalsAsMatrix(squares) {
    const diagonals = [];
    const length = squares.length;
    // Nurkissa ei voi olla siirtoa --> sekä i että j käydään vain -2 asti.
    // Ensin kerätään diagonaalit rivien mukaan.
    for (let i = 0; i < length - 2; i++) {
      const diag = [];
      for (let k = 0; k < length - i; k++) {
        diag.push(squares[i + k][k]);
      }
      diagonals.push(diag);
    }
    // Sitten kerätään diagonaalit sarakkeiden mukaan.
    for (let j = 1; j < length - 2; j++) {
      const diag = [];
      for (let k = 0; k < length - j; k++) {
        diag.push(squares[k][j + k]);
      }
      diagonals.push(diag);
    }
    return diagonals;
  }

  /**
   * Muuntaa "vasemmalta oikealle laskevan" diagonaalin mukaisesti tapahtuvan
   * siirron ja siirrossa käännettävien nappuloiden rivien ja sarakkeiden
   * indeksit takaisin pelilaudan i-j-koordinaatteihin.
   * Diagonaalin indeksistä voi päätellä sen sijainnin laudalla:
   * ensin kerättiin diagonaalit keskiviivasta alaspäin (rivejä pitkin), sitten
   * keskiviivasta oikealle (sarakkeita pitkin).
   * @param {Move} move
   * @param {number} k - Diagonaalin indeksi laskevien diagonaalien taulukossa.
   * @param {number} count - Diagonaalirivien lukumäärä.
   * @returns {Move} Siirto, jonka indeksit ja sarakkeet ovat nyt luettavissa
   * suoraan pelilaudan i-j-koordinaatteina.
   */
  transformFallingDiagonalIndices(move, k, count) {
    let iOffset = 0;
    let jOffset = 0;
    const halfway = count / 2;
    const moveAlongColumns = halfway < k;
    if (moveAlongColumns) {
      iOffset = -k;
      jOffset = k - Math.floor(halfway);
    }
    const newFlippables = [];
    for (let flip of move.flippables) {
      const newFlip = {
        i: flip.i + flip.j + iOffset,
        j: flip.j + jOffset,
      };
      newFlippables.push(newFlip);
    }
    const newMove = {
      row: move.row + move.column + iOffset,
      column: move.column + jOffset,
      flippables: newFlippables,
    };
    return newMove;
  }

  /**
   * Laskee ja palauttaa mahdolliset sääntöjen mukaiset siirrot
   * pelilaudan "vasemmalta oikealle nousevista" diagonaaleista.
   * @param {Squares} squares
   * @param {Array<RegExp>} regexes - Säännölliset lausekkeet kahdelle
   * erilaiselle luvalliselle siirrolle.
   * @returns {Array<Move>}
   */
  calculateRisingDiagonalMoves(squares, regexes) {
    const moves = [];
    const diagonals = this.getRisingDiagonalsAsMatrix(squares);
    const count = diagonals.length;
    for (let k = 0; k < diagonals.length; k++) {
      const diag = diagonals[k];
      for (let re of regexes) {
        const diagonalMoves = this.calculateRowMoves(diag, k, re);
        for (let move of diagonalMoves) {
          move = this.transformRisingDiagonalIndices(
            move,
            k,
            count,
            squares.length
          );
          moves.push(move);
        }
      }
    }
    return moves;
  }

  /**
   * Palauttaa pelilaudan "vasemmalta oikealle nousevat" diagonaalit.
   * Nurkissa [0,0] ja [pituus-1,pituus-1] ei voi olla siirtoa -->
   * jätetään 2 indeksin väli. Aloitetaan siis vasemmasta alanurkasta:
   * Ensin siitä ylöspäin, sitten siitä oikealle.
   * @param {Squares} squares
   * @returns {Array<Array<number>>} Lista diagonaalisista riveistä.
   */
  getRisingDiagonalsAsMatrix(squares) {
    const diagonals = [];
    const length = squares.length;
    // Ensin kerätään diagonaalit rivien mukaan.
    for (let i = length - 1; 1 < i; i--) {
      const diag = [];
      for (let k = 0; k < i + 1; k++) {
        diag.push(squares[i - k][k]);
      }
      diagonals.push(diag);
    }
    // Sitten kerätään diagonaalit sarakkeiden mukaan.
    for (let j = 1; j < length - 2; j++) {
      const diag = [];
      for (let k = 0; k < length - j; k++) {
        diag.push(squares[length - 1 - k][j + k]);
      }
      diagonals.push(diag);
    }
    return diagonals;
  }

  /**
   * Muuntaa "vasemmalta oikealle nousevan" diagonaalin mukaisesti tapahtuvan
   * siirron ja siirrossa käännettävien nappuloiden rivien ja sarakkeiden
   * indeksit takaisin pelilaudan i-j-koordinaatteihin.
   * Diagonaalin indeksistä voi päätellä sen sijainnin laudalla:
   * Ensin kerättiin diagonaalit nurkasta [pituus-1,0] ylöspäin eli rivejä
   * pitkin, sitten samasta nurkasta oikealle eli sarakkeita pitkin.
   * @param {Move} move
   * @param {number} k - Diagonaalin indeksi nousevien diagonaalien taulukossa.
   * @param {number} count - Diagonaalirivien lukumäärä.
   * @param {number} boardLength - Laudan sivun pituus
   * @returns {Move} Siirto, jonka indeksit ja sarakkeet ovat nyt luettavissa
   * suoraan pelilaudan i-j-koordinaatteina.
   */
  transformRisingDiagonalIndices(move, k, count, boardLength) {
    let iOffset = boardLength - 1 - 2 * k;
    let jOffset = 0;
    const halfway = count / 2;
    const moveAlongColumns = halfway < k;
    if (moveAlongColumns) {
      iOffset = boardLength - 1 - k;
      jOffset = k - Math.floor(halfway);
    }
    const newFlippables = [];
    for (let flip of move.flippables) {
      const newFlip = {
        i: flip.i - flip.j + iOffset,
        j: flip.j + jOffset,
      };
      newFlippables.push(newFlip);
    }
    const newMove = {
      row: move.row - move.column + iOffset,
      column: move.column + jOffset,
      flippables: newFlippables,
    };
    return newMove;
  }

  /**
   * Merkitsee pelilaudalle sallittujen siirtojen ruudut.
   * @param {Array<Move>} legalMoves
   * @param {Squares} squares
   * @returns {Squares} Pelilauta, johon on merkitty sallitut siirrot.
   */
  markLegalSquares(legalMoves, squares) {
    const newSquares = this.copyMatrix(squares);

    const legal = 3;
    for (let move of legalMoves) {
      newSquares[move.row][move.column] = legal;
    }
    return newSquares;
  }

  /**
   * Muuttaa pelilaudan sallittujen siirtojen ruudut tyhjiksi ruuduiksi.
   * @param {Squares} squares
   * @returns {ruudut} Pelilauta, jossa sallitut ruudut on muutettu tyhjiksi.
   */
  clearLegalSquares(squares) {
    const newSquares = this.copyMatrix(squares);
    const legal = 3;
    for (let i = 0; i < newSquares.length; i++) {
      for (let j = 0; j < newSquares.length; j++) {
        if (newSquares[i][j] === legal) {
          newSquares[i][j] = 0;
        }
      }
    }
    return newSquares;
  }

  /**
   * Palauttaa pelaajan pelilaudalla olevien nappuloiden lukumäärän.
   * @param {number} player - 1: mustat, 2: valkoiset.
   * @param {Squares} squares
   * @returns {number}
   */
  countPlayerDiscs(player, squares) {
    let count = 0;
    for (let row of squares) {
      for (let square of row) {
        if (square === player) {
          count++;
        }
      }
    }
    return count;
  }

  /**
   * Palauttaa vapaiden ruutujen lukumäärän pelilaudalla.
   * @param {Squares} squares
   * @returns {number}
   */
  countVacantSquares(squares) {
    let count = 0;
    for (let row of squares) {
      for (let square of row) {
        if (square === 0) {
          count++;
        }
      }
    }
    return count;
  }

  /**
   * Palauttaa kopion kaksiulotteisesta (primitiivi)matriisista.
   * @param {Array<Array<any>>} matrix
   */
  copyMatrix(matrix) {
    const newMatrix = [];
    for (let row of matrix) {
      newMatrix.push(Array.from(row));
    }
    return newMatrix;
  }

  /**
   * Käsittelee ruutujen dragenter-tapahtuman, eli tallentaa tilaan listan
   * käännettävistä nappuloista, jos tähän ruutuun tehtäisiin siirto.
   * @param {Object} event - Ruudun dragenter-tapahtuma.
   * @param {number} marking - 0: tyhjä, 1: musta nappula, 2: valkoinen
   * nappula, 3: sallittu siirto.
   * @param {?Object} [square] - touchmove-tapahtumasta tuleva div-elementti.
   */
  handleDragEnter(event, marking, square) {
    if (marking !== 3) {
      this.setState({ flippables: [] });
      return;
    }
    const target = square ? square : event.target;
    const id = target.id; // muotoa r12s5
    const rowIndex = id.indexOf("r") + 1;
    const columnIndex = id.indexOf("s") + 1;
    const rowStr = id.substring(rowIndex, columnIndex);
    const row = parseInt(rowStr);
    const columnStr = id.substring(columnIndex);
    const column = parseInt(columnStr);

    const legalMoves = this.state.legalMoves;
    const flippables = this.getFlippables(row, column, legalMoves);
    this.setState({ flippables: flippables });
  }

  /**
   * Palauttaa listan ruutuun tehtävän siirron käännettävistä ruuduista.
   * @param {number} row - Pelilaudan rivi, johon siirto tehtäisiin.
   * @param {number} column - Pelilaudan sarake, johon siirto tehtäisiin.
   * @param {Array<Move>} moves - Lista sallituista siirroista.
   * @returns {Array<Flippable>}
   */
  getFlippables(row, column, moves) {
    const flippables = [];
    for (let move of moves) {
      if (move.row === row && move.column === column) {
        for (let flip of move.flippables) {
          flippables.push(flip);
        }
      }
    }
    return flippables;
  }

  /**
   * Käsittelee touchstart-tapahtuman
   * @param {Object} event
   */
  handleTouchStart(event) {
    this.updateTouch(event);
  }

  /**
   * Päivittää ohjelman tilan kosketustapahtumissa.
   * @param {Object} event - Ruudun touchstart- tai touchmove-tapahtuma.
   */
  updateTouch(event) {
    // Koska kosketustapahtumissa välittyy vain elementti josta kosketus alkoi,
    // niin tällä hetkellä kosketuksen alla oleva elementti on haettava sivulta
    // koordinaattiensa perusteella.
    const x = event.touches[0].pageX;
    const y = event.touches[0].pageY;
    let target = document.elementFromPoint(x, y);
    if (target == null || target.id[0] !== "r") {
      this.setState({
        flippables: [],
        touchX: x,
        touchY: y,
      });
    } else {
      // Ollaan ruudun päällä.
      this.setState({ touchX: x, touchY: y });
      const marking = +target.dataset.marking;
      this.handleDragEnter(event, marking, target);
    }
  }

  /**
   * Käsittelee ruutujen touchmove-tapahtuman.
   * @param {Object} event
   */
  handleTouchMove(event) {
    this.updateTouch(event);
  }

  handleTouchEnd(event) {
    // Koska kosketustapahtumissa välittyy vain elementti josta kosketus alkoi,
    // niin elementti, johon kosketus päättyy on haettava sivulta
    // koordinaattiensa perusteella.
    this.setState({ flippables: [] });
    const x = this.state.touchX;
    const y = this.state.touchY;
    const target = document.elementFromPoint(x, y);

    // Ainoastaan ruutuun saa pudottaa, ja niiden id on muotoa 'r2s9'
    if (target == null || target.id[0] !== "r") {
      return;
    }
    const row = +target.dataset.row;
    const column = +target.dataset.column;
    const player = this.state.nextPlayer;
    this.handleDrop(event, row, column, player);
  }

  /**
   * Päivittää pelin tilan kun pelilaudan sallittuun ruutuun pudotetaan
   * pelaajan siirron nappula.
   * @param {Object} event - Ruutuun tehtävä drop-tapahtuma.
   * @param {number} row - Kohderuudun rivi pelilaudalla.
   * @param {number} column - Kohderuudun sarake pelilaudalla.
   * @param {number} player - Vuorossa oleva pelaaja. 1: mustat, 2: valkoiset.
   */
  handleDrop(event, row, column, player) {
    const squares = this.state.squares;
    const marking = squares[row][column];
    const legal = 3;

    if (marking !== legal) {
      return;
    }

    if (player !== 1 && player !== 2) {
      return; // tapahtui virheellinen drop, esimerkiksi tekstiä.
    }
    const newState = this.getNewState(row, column, player, this.state);

    let stateForDoubleTurn;
    if (0 < newState.skippedTurns) {
      stateForDoubleTurn = this.getNewState(row, column, player, newState);
      stateForDoubleTurn.turnWasSkipped = true;
    } else {
      stateForDoubleTurn = newState;
      stateForDoubleTurn.turnWasSkipped = false;
    }

    stateForDoubleTurn.skippedTurns = 0;
    this.setState(stateForDoubleTurn);
  }

  /**
   * @typedef {Object} Tila
   * @property {Squares} squares - Pelilauta kun mahdolliset siirrot on merkitty.
   * @property {number} lkm1 - Mustien nappuloiden lukumäärä laudalla.
   * @property {number} lkm2 - Valkoisten nappuloiden lukumäärä laudalla.
   * @property {number} vapaitaRuutuja - Tyhjien ruutujen lukumäärä laudalla.
   * @property {number} vuorossa - 1: mustat, 2: valkoiset.
   * @property {Array<Move>} legalMoves - Seuraavan vuoron sallitut
   * siirrot.
   * @property {Array<Flippable>} kaannettavat - Siirrossa käännettävät
   * vastustajan nappulat.
   * @property {?number} voittaja - Kumpi pelaaja on voittanut, vai kumpikaan.
   * @property {number} skippedTurns - Montako vuoroa on jätetty peräkkäin
   * @property {boolean} [vuoroSkipattiin] - Hypättiinkö edellisen vuoron yli.
   */

  /**
   * Palauttaa pelin uuden tilan, kun siirto tehdään.
   * @param {number} row - Laudan rivi, johon tehtiin siirto.
   * @param {number} column - Laudan sarake, johon tehtiin siirto.
   * @param {number} player - 1: mustat, 2: valkoiset.
   * @param {Tila} state - Pelin tila ennen siirtoa.
   * @returns {Tila} Pelin tila siirron jälkeen.
   */
  getNewState(row, column, player, state) {
    const squaresCopy = this.copyMatrix(state.squares);
    let clearedSquares = this.clearLegalSquares(squaresCopy);
    clearedSquares[row][column] = +player;

    const flippedSquares = this.flipConqueredDisks(
      row,
      column,
      player,
      state.legalMoves,
      clearedSquares
    );

    const nextPlayer =
      0 < state.skippedTurns ? player : 1 + (player % 2);

    const newLegalMoves = this.calculateLegalMoves(
      nextPlayer,
      flippedSquares
    );

    const newVacantSquares = this.countVacantSquares(flippedSquares);
    const vacantSquaresLeft = 0 < newVacantSquares;
    const noLegalmoves = newLegalMoves.length === 0;
    const turnWillBeSkipped = noLegalmoves && vacantSquaresLeft;
    const newSkippedTurns = turnWillBeSkipped ? ++state.skippedTurns : 0;

    const gameEnds =
      newVacantSquares === 0 ||
      newSkippedTurns === 2 ||
      (this.state.turnWasSkipped && noLegalmoves);
    const newCount1 = this.countPlayerDiscs(1, flippedSquares);
    const newCount2 = this.countPlayerDiscs(2, flippedSquares);
    const winner = gameEnds
      ? this.calculateWinner(newCount1, newCount2)
      : null;

    // Erikoistapaus: jos peli päättyy ennen kuin lauta on täynnä, niin
    // voittavan pelaajan pisteisiin lisätään tyhjien ruutujen lkm.
    const count1Augmented =
      winner === 1 ? newCount1 + newVacantSquares : newCount1;
    const count2Augmented =
      winner === 2 ? newCount2 + newVacantSquares : newCount2;

    const nextPlayerForReal = noLegalmoves ? player : nextPlayer;

    const markedSquares = this.markLegalSquares(
      newLegalMoves,
      flippedSquares
    );

    const newState = {
      squares: markedSquares,
      count1: count1Augmented,
      count2: count2Augmented,
      vacantSquares: newVacantSquares,
      nextPlayer: nextPlayerForReal,
      skippedTurns: newSkippedTurns,
      legalMoves: newLegalMoves,
      flippables: [],
      winner: winner,
    };
    return newState;
  }

  /**
   * Palauttaa pelilaudan tilanteen, kun sallittuun ruutuun tehdyn siirron
   * käännettävät vastustajan nappulat on käännetty.
   * @param {number} row - Pelilaudan rivi, johon siirto tehtiin.
   * @param {number} column - Pelilaudan sarake, johon siirto tehtiin.
   * @param {number} player - 1: mustat, 2: valkoiset.
   * @param {Array<Move>} legalMoves
   * @param {Squares} squares
   * @returns {Squares} Ruudut, kun siirron valtaamat nappulat on käännetty.
   */
  flipConqueredDisks(row, column, player, legalMoves, squares) {
    const moves = legalMoves.filter(
      (move) => move.row === row && move.column === column
    );
    const newSquares = this.copyMatrix(squares);
    for (let move of moves) {
      for (let flip of move.flippables) {
        newSquares[flip.i][flip.j] = player;
      }
    }
    return newSquares;
  }

  /**
   * Laskee kumpi pelaaja voitti, vai tuliko tasapeli:
   *    - 0: tuli tasapeli
   *    - 1: mustilla pelaava voitti
   *    - 2: valkoisilla pelaava voitti
   * @param {number} count1 - Mustien nappuloiden lukumäärä pelilaudalla.
   * @param {number} count2 - Valkoisten nappuloiden lukumäärä pelilaudalla.
   */
  calculateWinner(count1, count2) {
    if (count1 < count2) {
      return 2;
    } else if (count2 < count1) {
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
        <InfoArea
          name1={this.props.name1}
          name2={this.props.name2}
          count1={this.state.count1}
          count2={this.state.count2}
          nextPlayer={this.state.nextPlayer}
          winner={this.state.winner}
          squareSize={this.props.squareSize}
          windowWidth={this.props.windowWidth}
          onTouchStart={this.handleTouchStart}
        />
        <CommentatorText
          name1={this.props.name1}
          name2={this.props.name2}
          nextPlayer={this.state.nextPlayer}
          winner={this.state.winner}
          turnWasSkipped={this.state.turnWasSkipped}
        />
        <div id="div-lauta-container">
          <Board
            boardSize={this.props.boardSize}
            squareSize={this.props.squareSize}
            squares={this.state.squares}
            legalMoves={this.state.legalMoves}
            flippables={this.state.flippables}
            nextPlayer={this.state.nextPlayer}
            onDragEnter={this.handleDragEnter}
            onDrop={this.handleDrop}
            onTouchStart={this.handleTouchStart}
            onTouchMove={this.handleTouchMove}
            onTouchEnd={this.handleTouchEnd}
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
class InfoArea extends React.Component {
  constructor(props) {
    super(props);
  }

  render() {
    return (
      /* jshint ignore:start */
      <div id="div-tietoalue">
        <PlayersDraggableDisc
          name={this.props.name1}
          player={1}
          nextPlayer={this.props.nextPlayer}
          winner={this.props.winner}
          count={this.props.count1}
          squareSize={this.props.squareSize}
          windowWidth={this.props.windowWidth}
          onTouchStart={this.props.onTouchStart}
        />
        <PointsDisplay
          name1={this.props.name1}
          name2={this.props.name2}
          points1={this.props.count1}
          points2={this.props.count2}
          winner={this.props.winner}
        />
        <PlayersDraggableDisc
          name={this.props.name2}
          player={2}
          nextPlayer={this.props.nextPlayer}
          winner={this.props.winner}
          count={this.props.count2}
          squareSize={this.props.squareSize}
          windowWidth={this.props.windowWidth}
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
function PlayersDraggableDisc(props) {
  const isOpponentsTurn = props.player !== props.nextPlayer;
  const gameOver = props.winner != null;
  const isHidden = isOpponentsTurn || gameOver;
  const thisPlayerWon = props.player === props.winner;
  const textClass = thisPlayerWon ? "korostettu" : "";
  const discSize = props.windowWidth <= 600 ? 50 : 80; // Hardkoodattu

  return (
    /* jshint ignore:start */
    <div className={"div-pelaajan-tiedot" + props.player}>
      <p className={textClass}>{props.name}</p>
      <DraggableDisk
        playewr={props.player}
        squareSize={discSize}
        isHidden={isHidden}
        onTouchStart={props.onTouchStart}
      />
    </div>
    /* jshint ignore:end */
  );
}

/**
 * Komponentti pelin pistenäytölle.
 * @param {Object} props
 */
function PointsDisplay(props) {
  const highlight1 = props.winner === 1 ? "korostettu" : "";
  const highlight2 = props.winner === 2 ? "korostettu" : "";
  return (
    /* jshint ignore:start */
    <table>
      <thead>
        <tr>
          <td id="th-pisteet" colSpan="2">
            Points
          </td>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td className={highlight1}>Black</td>
          <td className={highlight2}>White</td>
        </tr>
        <tr>
          <td className={highlight1}>{props.points1}</td>
          <td className={highlight2}>{props.points2}</td>
        </tr>
      </tbody>
    </table>
    /* jshint ignore:end */
  );
}

/**
 * Komponentti raahattavalle pelaajan nappulalle.
 */
class DraggableDisk extends React.Component {
  constructor(props) {
    super(props);
    this.handleDragStart = this.handleDragStart.bind(this);
    this.handleTouchStart = this.handleTouchStart.bind(this);
  }

  /**
   * @param {Object} event
   */
  handleDragStart(event) {
    event.dataTransfer.effectAllowed = "all";
  }

  /**
   * @param {Object} event
   */
  handleTouchStart(event) {
    this.props.onTouchStart(event);
  }

  render() {
    const isDraggable = !this.props.isHidden;
    return (
      /* jshint ignore:start */
      <div
        className="div-nappula-drag"
        draggable={isDraggable}
        onDragStart={this.handleDragStart}
        onTouchStart={this.handleTouchStart}
      >
        <Disk {...this.props} />
      </div>
      /* jshint ignore:end */
    );
  }
}

/**
 * @param {Object} props
 */
function Disk(props) {
  const squareSize = parseInt(props.squareSize);
  const svgClass = props.isHidden ? "piilotettu" : "";
  let circleClass;
  if (props.isFlippable) {
    circleClass = "circle-kaannettava";
  } else {
    circleClass = props.player === 1 ? "circle-pelaaja1" : "circle-pelaaja2";
  }
  return (
    /* jshint ignore:start */
    <svg
      version="1.1"
      baseProfile="full"
      width={squareSize}
      height={squareSize}
      xmlns="http://www.w3.org/2000/svg"
      className={svgClass}
    >
      <circle
        className={circleClass}
        cx={squareSize * 0.5}
        cy={squareSize * 0.5}
        r={squareSize * 0.45}
      />
    </svg>
    /* jshint ignore:end */
  );
}

class CommentatorText extends React.Component {
  constructor(props) {
    super(props);
    this.getCommentary = this.getCommentary.bind(this);
    this.getNextPlayerText = this.getNextPlayerText.bind(this);
    this.getWinnerText = this.getWinnerText.bind(this);
  }

  /**
   * Palauttaa pelin tilannetta koskevan selostustekstin.
   * @param {number} nextPlayer - 1: mustat, 2: valkoiset.
   * @param {boolean} turnWasSkipped - Jätettiinkö äsken yksi vuoro väliin.
   * @param {?number} winner - Kumpi voitti, vai voittiko kumpikaan.
   * @returns {string}
   */
  getCommentary(nextPlayer, turnWasSkipped, winner) {
    const commentary =
      winner === null
        ? this.getNextPlayerText(nextPlayer, turnWasSkipped)
        : this.getWinnerText(winner);
    return commentary;
  }

  /**
   * Palauttaa tekstin siitä, kumpi pelaaja on seuraavaksi vuorossa.
   * @param {number} nextPlayer - 1: mustat, 2: valkoiset.
   * @param {boolean} turnWasSkipped - Jätettiinkö äsken yksi vuoro väliin.
   * @returns {string}
   */
  getNextPlayerText(nextPlayer, turnWasSkipped) {
    const name = this.props["name" + nextPlayer];
    const text = turnWasSkipped
      ? `No allowed moves, ${name} continues`
      : `Next player: ${name}`;
    return text;
  }

  /**
   * Palauttaa tekstin siitä, kumpi pelaaja voitti, vai tuliko tasapeli.
   * @param {number} winner - Kumpi voitti, vai voittiko kumpikaan.
   * @returns {string}
   */
  getWinnerText(winner) {
    if (0 < winner) {
      let winnerName = this.props["name" + winner];
      return `${winnerName} won!`;
    } else if (winner === 0) {
      return "Draw!";
    } else {
      return null;
    }
  }

  render() {
    let commentary = this.getCommentary(
      this.props.nextPlayer,
      this.props.turnWasSkipped,
      this.props.winner
    );
    return (
      /* jshint ignore:start */
      <p id="p-selostus">{commentary}</p>
      /* jshint ignore:end */
    );
  }
}

/**
 * Komponentti pelilaudalle ruutuineen ja nappuloineen.
 */
class Board extends React.Component {
  /**
   * Palauttaa, kuuluuko ruutu siirron valtaamiin nappuloihin.
   * @param {number} i - Nappulan ruudun rivi pelilaudalla.
   * @param {number} j - Nappulan ruudun sarake pelilaudalla.
   * @param {Array<Flippable>} flippables - Siirrossa käännettävät nappulat.
   * @returns {boolean}
   */
  isSquareFlippable(i, j, flippables) {
    for (let flip of flippables) {
      if (flip.i === i && flip.j === j) {
        return true;
      }
    }
    return false;
  }

  render() {
    const squares = [];
    const boardSize = this.props.boardSize;
    const squareSize = this.props.squareSize;
    for (let i = 0; i < boardSize; i++) {
      for (let j = 0; j < boardSize; j++) {
        const isFlippable = this.isSquareFlippable(
          i,
          j,
          this.props.flippables
        );
        /* jshint ignore:start */
        const square = (
          <Square
            key={"r" + i + "s" + j}
            row={i}
            column={j}
            size={squareSize}
            marking={this.props.squares[i][j]}
            isFlippable={isFlippable}
            nextPlayer={this.props.nextPlayer}
            onDragEnter={this.props.onDragEnter}
            onDrop={this.props.onDrop}
            onTouchStart={this.props.onTouchStart}
            onTouchMove={this.props.onTouchMove}
            onTouchEnd={this.props.onTouchEnd}
          />
        );
        squares.push(square);
        /* jshint ignore:end */
      }
    }
    return (
      /* jshint ignore:start */
      <div
        id="lauta"
        style={{
          gridTemplateColumns:
            `repeat(${boardSize}, ${squareSize}px)`,
        }}
      >
        {squares}
      </div>
      /* jshint ignore:end */
    );
  }
}

class Square extends React.Component {
  constructor(props) {
    super(props);
    this.state = { isFlippable: this.props.isFlippable };
    this.handleDragEnter = this.handleDragEnter.bind(this);
    this.handleDragOver = this.handleDragOver.bind(this);
    this.handleDrop = this.handleDrop.bind(this);
    this.handleTouchStart = this.handleTouchStart.bind(this);
    this.handleTouchMove = this.handleTouchMove.bind(this);
    this.handleTouchEnd = this.handleTouchEnd.bind(this);
  }

  handleDragEnter(event) {
    // Liitetään tapahtumaan tieto siitä, millaiseen ruutuun saavuttiin.
    const marking = this.props.marking;
    this.props.onDragEnter(event, marking);
  }

  handleDragOver(event) {
    event.preventDefault();
    event.dataTransfer.dropEffect = "copy";
  }

  handleDrop(event) {
    event.preventDefault();
    const row = this.props.row;
    const column = this.props.column;
    const player = this.props.nextPlayer;
    this.props.onDrop(event, row, column, player);
  }

  handleTouchStart(event) {
    this.props.onTouchStart(event);
  }

  handleTouchMove(event) {
    this.props.onTouchMove(event);
  }

  handleTouchEnd(event) {
    event.preventDefault();
    this.props.onTouchEnd(event);
  }

  render() {
    /* jshint ignore:start */
    const squareSize = this.props.size;
    const marking = this.props.marking;
    const empty = 0;
    const player1 = 1;
    const player2 = 2;
    const legal = 3;

    let disc;
    let legalClass = "";
    if (marking === empty) {
      disc = null;
    } else if (marking === player1 || marking === player2) {
      disc = (
        <Disk
          player={this.props.marking}
          squareSize={squareSize}
          isFlippable={this.props.isFlippable}
        />
      );
    } else if (marking === legal) {
      legalClass = " sallittu";
    }
    const dimensions = {
      width: squareSize + "px",
      height: squareSize + "px",
    };
    const row = this.props.row;
    const column = this.props.column;

    return (
      <div
        id={"r" + row + "s" + column}
        data-marking={marking}
        data-row={row}
        data-column={column}
        style={dimensions}
        className={"ruutu" + legalClass}
        onDragEnter={this.handleDragEnter}
        onDragOver={this.handleDragOver}
        onDrop={this.handleDrop}
        onTouchStart={this.handleTouchStart}
        onTouchMove={this.handleTouchMove}
        onTouchEnd={this.handleTouchEnd}
      >
        {disc}
      </div>
    );
    /* jshint ignore:end */
  }
}

/* jshint ignore:start */
ReactDOM.render(<App />, document.getElementById("root"));
/* jshint ignore:end */

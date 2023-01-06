// noinspection JSUnresolvedVariable

/** @format
 * @author Juho Kettunen jupekett
 */

/* global React */
/* global ReactDOM */
"use strict";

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
      boardSize: 8, // squares per side
      squareSize: 80, // pixels. Immediately replaced after mounting.
      windowWidth: 768, // pixels. Immediately replaced after mounting.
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
   * @returns {number} pixels
   */
  calculateSquareSize() {
    const windowWidth = this.getWindowWidth();
    const windowHeight = this.getWindowHeight();

    // Height values are hardcoded, because originally I didn't come up with better
    // way to attain all necessary dimensions from child objects, etc.
    const isSmallScreen = windowWidth <= 600;

    const mobileChromeHeaderHeight = 60;
    const infoAreaHeight = isSmallScreen ? 220 - mobileChromeHeaderHeight : 220;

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
   * @returns {number} pixels
   */
  getWindowWidth() {
    return (
      window.innerWidth ||
      document.documentElement.clientWidth ||
      document.body.clientWidth
    );
  }

  /**
   * @returns {number} pixels
   */
  getWindowHeight() {
    return (
      window.innerHeight ||
      document.documentElement.clientHeight ||
      document.body.clientHeight
    );
  }

  handleSettingsClick() {
    this.setState({ view: "settings" });
  }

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
      this.state.view === "settings" ? "settings-background" : "game-background";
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
      <div id="div-page" className={backgroundClass}>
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
          id="button-settings"
          className={this.props.view === "settings" ? "hidden" : ""}
          onClick={this.handleSettingsClick}
        >
          Settings
        </button>
        <h1 id="h1-header-main">Othello</h1>
      </div>
      /* jshint ignore:end */
    );
  }
}

class SettingsView extends React.Component {
  constructor(props) {
    super(props);
    this.handleBlur = this.handleBlur.bind(this);
    this.handleChange = this.handleChange.bind(this);
    this.handleSubmit = this.handleSubmit.bind(this);
  }

  handleBlur(event) {
    this.props.onBlur(event);
  }

  handleChange(event) {
    this.props.onChange(event);
  }

  handleSubmit(event) {
    this.props.onSubmit(event);
  }

  render() {
    /* jshint ignore:start */
    return (
      <form action="" id="settings-form" onSubmit={this.handleSubmit}>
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
          id="button-settings-submit"
          type="submit"
          form="settings-form"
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

  handleBlur(event) {
    this.props.onBlur(event);
  }

  handleChange(event) {
    this.props.onChange(event);
  }

  render() {
    return (
      /* jshint ignore:start */
      <div className="div-namefield">
        <label
          className="label-namefield"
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

  handleChange(event) {
    this.props.onChange(event);
  }

  render() {
    return (
      /* jshint ignore:start */
      <div className="div-slider">
        <label htmlFor="boardSize">Board size:</label>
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
      emptySquares: props.boardSize * props.boardSize - 4,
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
    this.updateTouchPosition = this.updateTouchPosition.bind(this);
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
   * Arrangement of disks on the board at a given time instant.
   * Status numbers for squares:
   *  - 0: empty
   *  - 1: houses a black disc
   *  - 2: houses a white disc
   *  - 3: legal to make a move into
   * @typedef {Array<Array<number>>} Squares
   */

  /**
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
        squares[i1][i2] = 2 - Math.abs(i1 - i2); // alternate disks between rows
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
    const squares4x4 = [
      [2,2,2,0],
      [1,1,1,0],
      [0,1,1,0],
      [0,0,1,0],
    ]
    return squares4x4; */

    return squares;
  }

  /**
   * Coordinates for a disc about to be flipped.
   * @typedef {Object} Flippable
   *
   * @property {number} i - row
   * @property {number} j - column
   */

  /**
   * Player's move: where is the disc landing, and which opponent squares
   * are about to be flipped.
   * @typedef {Object} Move
   *
   * @property {number} row - disc's landing row
   * @property {number} column - disc's landing column
   * @property {Array<Flippable>} flippables - discs about to be flipped as consequence of the move
   */

  /**
   * Returns all possible legal moves for the player.
   * Possible disc arrangements:
   *   1) player disc --> 1..N opponent discs --> empty square
   *   2) empty square --> 1..N opponent discs --> player disc
   * @param {number} player - player 1 or 2
   * @param {Squares} squares
   * @returns {Array<Move>} legal moves for the player
   */
  calculateLegalMoves(player, squares) {
    const empty = 0;
    const opponent = player === 1 ? 2 : 1;

    const regexes = [];
    const regexStr1 = `${player}[${opponent}]+${empty}`;
    const regexStr2 = `${empty}[${opponent}]+${player}`;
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
   * Calculates all legal moves along rows
   * @param {Squares} squares - game situation
   * @param {Array<RegExp>} regexes - patterns for legal moves
   * @returns {Array<Move>} legal moves along rows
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
   * Calculates legal moves along one row.
   * Works identically for any integer array that represents
   * a dimension for movement, such as row, column and diagonal.
   * @param {Array<number>} row - row to check
   * @param {number} i - row index on the game board
   * @param {RegExp} regex - pattern for one possible move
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
      const distanceToEmptySquare = pattern.indexOf("0");
      const jMove = jPattern + distanceToEmptySquare;

      moves.push({
        row: i,
        column: jMove,
        flippables: flippables,
      });
    }
    return moves;
  }

  /**
   * Calculates legal moves along vertical columns.
   * @param {Squares} squares - current game situation
   * @param {Array<RegExp>} regexes - patterns for possible moves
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
   * @param {number} j - column index in the matrix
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
   * Swaps row and column indices for:
   *  - move's landing square
   *  - coordinates for all flippable disks of a move
   * @param {Move} move
   * @returns {Move} move with swapped values
   */
  swapMoveIndices(move) {
    const newFlippables = [];
    for (let flip of move.flippables) {
      const newFlip = {
        i: flip.j,
        j: flip.i,
      };
      newFlippables.push(newFlip);
    }
    const newMove = {
      row: move.column,
      column: move.row,
      flippables: newFlippables,
    };
    return newMove;
  }

  /**
   * Calculates all legal moves for game board diagonals
   * "falling from left to right".
   * @param {Squares} squares - game situation
   * @param {Array<RegExp>} regexes - patterns for possible moves
   * @returns {Array<Move>}
   */
  calculateFallingDiagonalMoves(squares, regexes) {
    const moves = [];
    const diagonals = this.getFallingDiagonalsAsMatrix(squares);
    const count = diagonals.length;

    for (let i = 0; i < diagonals.length; i++) {
      const diag = diagonals[i];

      for (let re of regexes) {
        const diagonalMoves = this.calculateRowMoves(diag, i, re);

        for (let move of diagonalMoves) {
          move = this.transformFallingDiagonalIndices(move, i, count);
          moves.push(move);
        }
      }
    }
    return moves;
  }

  /**
   * Gathers diagonals as rows into a two-dimensional array.
   * Start from upper left corner, continue downwards, then to the right.
   * @param {Squares} squares
   * @returns {Array<Array<number>>}
   */
  getFallingDiagonalsAsMatrix(squares) {
    const diagonals = [];
    const length = squares.length;

    // In the corners [0, length-1] and [length-1, 0] cannot contain a full move --> leave a gap of 2 indices.
    // Start from the "almost" upper left corner, and continue downwards.
    for (let i = 0; i < length - 2; i++) {
      const diag = [];

      for (let k = 0; k < length - i; k++) {
        diag.push(squares[i + k][k]);
      }
      diagonals.push(diag);
    }

    // Continue from the "almost" lower left corner, and continue to the right.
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
   * Transforms the virtual diagonal "falling from left to right" coordinates
   * back to actual board coordinates i and j.
   *
   * Diagonal's actual position on the board can be deduced from its index:
   * first we collected diagonals downwards from the boards bisecting line (along the rows),
   * then to the right from the bisecting line (along columns).
   * @param {Move} move
   * @param {number} indexOfDiagonal - index of the processed diagonal in its host array
   * @param {number} numberOfDiagonals
   * @returns {Move} new move whose coordinates are human-readable as actual board coordinates.
   */
  transformFallingDiagonalIndices(move, indexOfDiagonal, numberOfDiagonals) {
    let iOffset = 0;
    let jOffset = 0;
    const halfway = numberOfDiagonals / 2;
    const moveAlongColumns = halfway < indexOfDiagonal;

    if (moveAlongColumns) {
      iOffset = -indexOfDiagonal;
      jOffset = indexOfDiagonal - Math.floor(halfway);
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
   * Calculates all legal moves for game board diagonals
   * "rising from left to right".
   * @param {Squares} squares - game situation
   * @param {Array<RegExp>} regexes - patterns for possible moves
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
   * Gathers diagonals as rows into a two-dimensional array.
   * Start from lower left corner, continue upwards, then to the right.
   * @param {Squares} squares
   * @returns {Array<Array<number>>}
   */
  getRisingDiagonalsAsMatrix(squares) {
    const diagonals = [];
    const length = squares.length;

    // In the corners [0,0] and [length-1, length-1] cannot contain a full move --> leave a gap of 2 indices.
    // Start from "almost" left lower corner, and continue upwards
    for (let i = length - 1; 1 < i; i--) {
      const diag = [];

      for (let k = 0; k < i + 1; k++) {
        diag.push(squares[i - k][k]);
      }
      diagonals.push(diag);
    }

    // Continue from "almost" upper left corner, and continue to the right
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
   * Transforms the virtual diagonal "rising from left to right" coordinates
   * back to actual board coordinates i and j.
   *
   * Diagonal's actual position on the board can be deduced from its index:
   * first we collected diagonals from corner [length-1, 0] upwards, which is along the rows.
   * Then from the same corner to the right, which is along the columns
   * then to the right from the bisecting line (along columns).
   * @param {Move} move
   * @param {number} indexOfDiagonal
   * @param {number} numberOfDiagonals
   * @param {number} boardLength
   * @returns {Move} new move whose coordinates are human-readable as actual board coordinates.
   */
  transformRisingDiagonalIndices(move, indexOfDiagonal, numberOfDiagonals, boardLength) {
    let iOffset = boardLength - 1 - 2 * indexOfDiagonal;
    let jOffset = 0;
    const halfway = numberOfDiagonals / 2;
    const moveAlongColumns = halfway < indexOfDiagonal;

    if (moveAlongColumns) {
      iOffset = boardLength - 1 - indexOfDiagonal;
      jOffset = indexOfDiagonal - Math.floor(halfway);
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
   * Marks board squares for legal moves
   * @param {Array<Move>} legalMoves
   * @param {Squares} squares
   * @returns {Squares}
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
   * Changes legal squares to empty squares
   * @param {Squares} squares
   * @returns {Squares}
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
   * @param {number} player - 1: black discs, 2: white discs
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
   * @param {Squares} squares
   * @returns {number}
   */
  countEmptySquares(squares) {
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
   * Copies a shallow copy of a two-dimensional array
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
   * Adds to state the discs that would be flipped by this move
   * @param {Object} event - dragEnter event for a square
   * @param {number} marking - 0: empty, 1: black disc, 2: white disc, 3: legal move
   * @param {?Object} [square] - div element coming from touchmove event
   */
  handleDragEnter(event, marking, square) {
    if (marking !== 3) {
      this.setState({ flippables: [] });
      return;
    }
    const target = square ? square : event.target;
    const id = target.id; // format: r12c5
    const rowIndex = id.indexOf("r") + 1;
    const columnIndex = id.indexOf("c") + 1;
    const rowStr = id.substring(rowIndex, columnIndex);
    const row = parseInt(rowStr);
    const columnStr = id.substring(columnIndex);
    const column = parseInt(columnStr);

    const legalMoves = this.state.legalMoves;
    const flippables = this.getFlippables(row, column, legalMoves);
    this.setState({ flippables: flippables });
  }

  /**
   * Lists discs made flippable by a move to this square
   * @param {number} row
   * @param {number} column
   * @param {Array<Move>} legalMoves
   * @returns {Array<Flippable>}
   */
  getFlippables(row, column, legalMoves) {
    const flippables = [];
    for (let move of legalMoves) {
      if (move.row === row && move.column === column) {
        for (let flip of move.flippables) {
          flippables.push(flip);
        }
      }
    }
    return flippables;
  }

  handleTouchStart(event) {
    this.updateTouchPosition(event);
  }

  /**
   * updates game state during touch events
   * @param {Object} event - touchstart or touchmove event of a square
   */
  updateTouchPosition(event) {
    // Because touch events only contain the element where touch began,
    // to find the element currently under the finger we must identify it through
    // its location on the page.
    const x = event.touches[0].pageX;
    const y = event.touches[0].pageY;
    let target = document.elementFromPoint(x, y);

    // square IDs have format 'r2c9'
    const notOverASquare = target == null || target.id[0] !== "r"
    if (notOverASquare) {
      this.setState({
        flippables: [],
        touchX: x,
        touchY: y,
      });
    } else {
      this.setState({ touchX: x, touchY: y });
      const marking = +target.dataset.marking;
      this.handleDragEnter(event, marking, target);
    }
  }

  handleTouchMove(event) {
    this.updateTouchPosition(event);
  }

  handleTouchEnd(event) {
    // Because touch events only contain the element where touch began,
    // to find the element where touch ends we must identify it through
    // its location on the page.
    this.setState({ flippables: [] });
    const x = this.state.touchX;
    const y = this.state.touchY;
    const target = document.elementFromPoint(x, y);

    // We only handle drops into squares, whose IDs have format 'r2c9'
    const notOverASquare = target == null || target.id[0] !== "r"
    if (notOverASquare) {
      return;
    }
    const row = +target.dataset.row;
    const column = +target.dataset.column;
    const player = this.state.nextPlayer;
    this.handleDrop(event, row, column, player);
  }

  /**
   * Updates game state when a player disc is dropped into a legal square.
   * @param {Object} event - drop event
   * @param {number} row
   * @param {number} column
   * @param {number} player - 1: black disks, 2: white discs.
   */
  handleDrop(event, row, column, player) {
    const squares = this.state.squares;
    const marking = squares[row][column];
    const legal = 3;

    if (marking !== legal) {
      return;
    }

    // Return if drag contained something other than the player's disk.
    // For example if player drags some highlighted text.
    // FIXME current condition doesn't work
    if (player !== 1 && player !== 2) {
      return;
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
   * Game state
   * @typedef {Object} State
   * @property {Squares} squares - current game situation
   * @property {number} count1 - number of black disks on the board
   * @property {number} count2 - number of white disks on the board
   * @property {number} emptySquares - numberOfEmpty disks on the board
   * @property {number} nextPlayer - 1 or 2
   * @property {Array<Move>} legalMoves - legal moves for next turn
   * @property {Array<Flippable>} flippables - opponent's disks potentially flipped by next move
   * @property {?number} winner - which player won, or none yet
   * @property {number} skippedTurns - number of successively skipped turns
   * @property {boolean} turnWasSkipped - did we just skip a turn?
   */

  /**
   * New game state after a move
   * @param {number} row
   * @param {number} column
   * @param {number} player - 1 or 2
   * @param {State} state - game state before the move
   * @returns {State}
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

    const newEmptySquares = this.countEmptySquares(flippedSquares);
    const emptySquaresLeft = 0 < newEmptySquares;
    const boardIsFull = !emptySquaresLeft;

    const noLegalmoves = newLegalMoves.length === 0;
    const turnWillBeSkipped = noLegalmoves && emptySquaresLeft;
    const newSkippedTurns = turnWillBeSkipped ? ++state.skippedTurns : 0;
    const tooManySkippedTurnsInARow = newSkippedTurns === 2;

    const gameEnds = boardIsFull
      || tooManySkippedTurnsInARow
      || (this.state.turnWasSkipped && noLegalmoves);

    const newCount1 = this.countPlayerDiscs(1, flippedSquares);
    const newCount2 = this.countPlayerDiscs(2, flippedSquares);
    const winner = gameEnds
      ? this.calculateWinner(newCount1, newCount2)
      : null;

    // Empty squares are added to winner's total
    const count1Augmented =
      winner === 1 ? newCount1 + newEmptySquares : newCount1;
    const count2Augmented =
      winner === 2 ? newCount2 + newEmptySquares : newCount2;

    // If opponent has no legal moves, current player continues
    const nextPlayerForReal = noLegalmoves ? player : nextPlayer;

    const markedSquares = this.markLegalSquares(
      newLegalMoves,
      flippedSquares
    );

    const newState = {
      squares: markedSquares,
      count1: count1Augmented,
      count2: count2Augmented,
      emptySquares: newEmptySquares,
      nextPlayer: nextPlayerForReal,
      skippedTurns: newSkippedTurns,
      legalMoves: newLegalMoves,
      flippables: [],
      winner: winner,
    };
    return newState;
  }

  /**
   * Marks disks flipped by a move
   * @param {number} row - row index of the move
   * @param {number} column - column index of the move
   * @param {number} player - 1 or 2
   * @param {Array<Move>} legalMoves
   * @param {Squares} squares
   * @returns {Squares}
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
   * Who won, or was it a draw?
   *    - 0: draw
   *    - 1: black disks won
   *    - 2: white disks won
   * @param {number} count1 - number of black disks on the board
   * @param {number} count2 - number of white disks on the board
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
        id="div-gamearea"
        // If we want touch to work on the entire game area, not only on board:
        /* onTouchMove={this.handleTouchMove} //
        onTouchEnd={this.handleTouchEnd} */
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
        <div id="div-board-container">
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

class InfoArea extends React.Component {
  constructor(props) {
    super(props);
  }

  render() {
    return (
      /* jshint ignore:start */
      <div id="div-infoarea">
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

function PlayersDraggableDisc(props) {
  const isOpponentsTurn = props.player !== props.nextPlayer;
  const gameOver = props.winner != null;
  const isHidden = isOpponentsTurn || gameOver;
  const thisPlayerWon = props.player === props.winner;
  const textClass = thisPlayerWon ? "highlighted" : "";
  const discSize = props.windowWidth <= 600 ? 50 : 80; // Hardkoodattu

  return (
    /* jshint ignore:start */
    <div className={"div-player-info" + props.player}>
      <p className={textClass}>{props.name}</p>
      <DraggableDisk
        player={props.player}
        squareSize={discSize}
        isHidden={isHidden}
        onTouchStart={props.onTouchStart}
      />
    </div>
    /* jshint ignore:end */
  );
}

function PointsDisplay(props) {
  const highlight1 = props.winner === 1 ? "highlighted" : "";
  const highlight2 = props.winner === 2 ? "highlighted" : "";
  return (
    /* jshint ignore:start */
    <table>
      <thead>
        <tr>
          <td id="th-points" colSpan="2">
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
 * Player's draggable disk to help mimic a real board game.
 */
class DraggableDisk extends React.Component {
  constructor(props) {
    super(props);
    this.handleDragStart = this.handleDragStart.bind(this);
    this.handleTouchStart = this.handleTouchStart.bind(this);
  }

  handleDragStart(event) {
    event.dataTransfer.effectAllowed = "all";
  }

  handleTouchStart(event) {
    this.props.onTouchStart(event);
  }

  render() {
    const isDraggable = !this.props.isHidden;
    return (
      /* jshint ignore:start */
      <div
        className="div-disk-drag"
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

function Disk(props) {
  const squareSize = parseInt(props.squareSize);
  const svgClass = props.isHidden ? "hidden" : "";
  let circleClass;
  if (props.isFlippable) {
    circleClass = "circle-flippable";
  } else {
    circleClass = props.player === 1 ? "circle-player1" : "circle-player2";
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
   * Commentary text about the game situation.
   * @param {number} nextPlayer - 1 or 2
   * @param {boolean} turnWasSkipped
   * @param {?number} winner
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
   * Who is the next player?
   * @param {number} nextPlayer - 1 or 2
   * @param {boolean} turnWasSkipped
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
   * Who won, or is the result a draw?
   * @param {number} winner
   * @returns {string|null}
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
      <p id="p-commentary">{commentary}</p>
      /* jshint ignore:end */
    );
  }
}

class Board extends React.Component {
  /**
   * Is square potentially flipped by the move?
   * @param {number} i - row
   * @param {number} j - column
   * @param {Array<Flippable>} flippables - squares potentially flipped by the move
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
            key={"r" + i + "c" + j}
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
        id="board"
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
    // attach information about which kind of square we landed into.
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
    let legalClassAddition = "";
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
      legalClassAddition = " legal";
    }
    const dimensions = {
      width: squareSize + "px",
      height: squareSize + "px",
    };
    const row = this.props.row;
    const column = this.props.column;

    return (
      <div
        id={"r" + row + "c" + column}
        data-marking={marking}
        data-row={row}
        data-column={column}
        style={dimensions}
        className={"square" + legalClassAddition}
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

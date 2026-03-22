export const DIRECTIONS = {
  UP: { x: 0, y: -1 },
  DOWN: { x: 0, y: 1 },
  LEFT: { x: -1, y: 0 },
  RIGHT: { x: 1, y: 0 },
};

const OPPOSITES = {
  UP: "DOWN",
  DOWN: "UP",
  LEFT: "RIGHT",
  RIGHT: "LEFT",
};

export function createInitialState(config = {}) {
  const width = config.width ?? 20;
  const height = config.height ?? 20;
  const snake = config.snake ?? [{ x: Math.floor(width / 2), y: Math.floor(height / 2) }];
  const direction = config.direction ?? "RIGHT";
  const food = config.food ?? spawnFood(width, height, snake, config.rng);

  return {
    width,
    height,
    snake: copySnake(snake),
    direction,
    score: 0,
    food,
    isGameOver: false,
    isPaused: false,
  };
}

export function applyDirectionInput(state, nextDirection) {
  if (state.isGameOver) {
    return state;
  }
  if (!DIRECTIONS[nextDirection]) {
    return state;
  }
  if (nextDirection === OPPOSITES[state.direction]) {
    return state;
  }

  return {
    ...state,
    direction: nextDirection,
  };
}

export function togglePause(state) {
  if (state.isGameOver) {
    return state;
  }
  return {
    ...state,
    isPaused: !state.isPaused,
  };
}

export function stepGame(state, rng = Math.random) {
  if (state.isGameOver || state.isPaused) {
    return state;
  }

  const move = DIRECTIONS[state.direction];
  const head = state.snake[0];
  const nextHead = { x: head.x + move.x, y: head.y + move.y };

  if (hitsWall(nextHead, state.width, state.height)) {
    return {
      ...state,
      isGameOver: true,
    };
  }

  const ateFood = nextHead.x === state.food.x && nextHead.y === state.food.y;
  const nextSnake = [nextHead, ...state.snake];
  if (!ateFood) {
    nextSnake.pop();
  }

  if (hitsSnake(nextHead, nextSnake, 1)) {
    return {
      ...state,
      isGameOver: true,
    };
  }

  const score = ateFood ? state.score + 1 : state.score;
  const food = ateFood ? spawnFood(state.width, state.height, nextSnake, rng) : state.food;

  return {
    ...state,
    snake: nextSnake,
    score,
    food,
  };
}

export function spawnFood(width, height, snake, rng = Math.random) {
  const occupied = new Set(snake.map((segment) => `${segment.x},${segment.y}`));
  const freeCells = [];

  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const key = `${x},${y}`;
      if (!occupied.has(key)) {
        freeCells.push({ x, y });
      }
    }
  }

  if (freeCells.length === 0) {
    return null;
  }

  const index = Math.floor(rng() * freeCells.length);
  return freeCells[index];
}

function hitsWall(position, width, height) {
  return position.x < 0 || position.x >= width || position.y < 0 || position.y >= height;
}

function hitsSnake(head, snake, startIndex) {
  for (let i = startIndex; i < snake.length; i += 1) {
    if (snake[i].x === head.x && snake[i].y === head.y) {
      return true;
    }
  }
  return false;
}

function copySnake(snake) {
  return snake.map((segment) => ({ x: segment.x, y: segment.y }));
}

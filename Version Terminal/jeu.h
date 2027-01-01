#pragma once
#include "main.h"
#include "questions.h"
#include "bot.h"
#include "input.h"

struct Etat{
    array<Bot, nbJoueurs> lBotsInternes;
    Bot botExterneAvant;
    Pioche pioche;
};

void jouer();

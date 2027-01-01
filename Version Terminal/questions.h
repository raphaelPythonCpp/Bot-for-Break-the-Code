#pragma once
#include "main.h"

struct Pioche{
    vector<int> lQuestionsInterdites;
    deque<int> lProchainesQuestions = {1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21}, lQuestionsUtilises;
    array<int, 6> lQuestionsActues;

    int iQuestion, iQuestionActue, n = -1;
    
    void melanger_pioche(mt19937 &gen){
        shuffle(lProchainesQuestions.begin(), lProchainesQuestions.end(), gen);
    }

    void mettre_nouvelle_carte(int i){
        lQuestionsActues[i] = lProchainesQuestions.front();
        lProchainesQuestions.pop_front();
    }
};

const array<string, 22> lNomsQuestions = {
    "None",
    // Positions
    "Where are your #0 tiles?",                                        // 1
    "Where are your #5 tiles?",                                        // 2
    "Where are your #1 xor #2 tiles?",                                 // 3
    "Where are your #3 xor #4 tiles?",                                 // 4
    "Where are your #6 xor #7 tiles?",                                 // 5
    "Where are your #8 xor #9 tiles?",                                 // 6
    // Comptages
    "How many of your tiles have black numbers?",                      // 7
    "How many of your tiles have white numbers?",                      // 8
    "How many even tiles do you have?",                                // 9
    "How many odd tiles do you have?",                                 // 10
    "How many of your tiles have the same number?",                    // 11
    // Sommes
    "What is the sum of your tiles?",                                  // 12
    "What is the sum of your black numbers?",                          // 13
    "What is the sum of your white numbers?",                          // 14
    "What is the sum of your 3 left-most tiles?",                      // 15
    "What is the sum of your 3 right-most tiles?",                     // 16
    "What is the sum of your central tiles?",                          // 17
    // Autres
    "What is the difference between your lowest and highest numbers?", // 18
    "Which neighbouring tiles have the same color?",                   // 19
    "Which neighbouring tiles have consecutive numbers?",              // 20
    "Is your C tile (strictly) greater than 4?"                        // 21
};

const array<pair<int, int>, 26> lQuestions = {
    make_pair(0, -1),                                       // 0 : inutilisée
    make_pair(1, 0),   make_pair(2, 5),                     // 1-2
    make_pair(3, 2),   make_pair(3, 1),                     // 3-4
    make_pair(4, 4),   make_pair(4, 3),                     // 5-6
    make_pair(5, 6),   make_pair(5, 7),                     // 7-8
    make_pair(6, 8),   make_pair(6, 9),                     // 9-10
    make_pair(7, -1),  make_pair(8, -1),  make_pair(9, -1), // 11-13
    make_pair(10, -1), make_pair(11, -1), make_pair(12, -1),// 14-16
    make_pair(13, -1), make_pair(14, -1), make_pair(15, -1),// 17-19
    make_pair(16, -1), make_pair(17, -1), make_pair(18, -1),// 20-22
    make_pair(19, -1), make_pair(20, -1), make_pair(21, -1) // 23-25
};

int question_to_cle(int iQuestion, int n);

void filtrer_possibilites(vector<int> &tableReponses, vector<int> &lPossibilites, int cleQuestion, int resAttendu);

pair<int, int> question_type_where(int &combinaison, int n);
vector<int> filtre_question_type_where(vector<int> &lCombinaisons0, int n, int posA, int posB);
int question_type_how_many(int &combinaison, int iQuestion);
vector<int> filtre_question_type_how_many(vector<int> &lCombinaisons0, int iQuestion, int resAttendu);
int question_type_sum(int &combinaison, int iQuestion);
vector<int> filtre_question_type_sum(vector<int> &lCombinaisons0, int iQuestion, int resAttendu);
int question_type_max_difference(int &combinaison);
vector<int> filtre_question_type_max_difference(vector<int> &lCombinaisons0, int resAttendu);
int question_type_voisin_meme_masque(int &combinaison, int iQuestion);
vector<int> filtre_question_type_voisin_meme_masque(vector<int> &lCombinaisons0, int iQuestion, int masqueResAttendu);
bool question_type_tuile_C_borne_min(int &combinaison);
vector<int> filtre_question_type_tuile_C_borne_min(vector<int> &lCombinaisons0, bool resAttendu);
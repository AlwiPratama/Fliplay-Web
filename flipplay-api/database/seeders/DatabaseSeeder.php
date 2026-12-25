<?php

namespace Database\Seeders;

use App\Models\Media;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        User::create(['name' => 'Alwi', 'email' => 'alwi@example.com', 'password' => Hash::make('password'), 'role' => 'creator']);
        User::create(['name' => 'Budi', 'email' => 'budi@example.com', 'password' => Hash::make('password'), 'role' => 'user']);

        $media = [
            ['Anime', 'Fullmetal Alchemist: Brotherhood', ['Action', 'Adventure'], 9.1, 2009, 'Tamat', 'Dua bersaudara mencari cara mengembalikan tubuh mereka setelah eksperimen alkimia yang gagal.', 64],
            ['Anime', 'Attack on Titan', ['Action', 'Drama'], 8.6, 2013, 'Tamat', 'Umat manusia bertahan hidup di balik tembok yang melindungi mereka dari para Titan.', 25],
            ['Anime', 'Haikyu!!', ['Sports', 'Comedy'], 8.4, 2014, 'Tamat', 'Shoyo Hinata mengejar mimpinya menjadi pemain voli hebat bersama tim SMA Karasuno.', 25],
            ['Anime', 'Violet Evergarden', ['Drama', 'Fantasy'], 8.7, 2018, 'Tamat', 'Seorang mantan prajurit belajar memahami perasaan manusia lewat kata-kata yang ia tulis.', 13],
            ['Anime', 'One Piece', ['Action', 'Adventure'], 8.7, 1999, 'Tayang', 'Monkey D. Luffy dan kru Topi Jerami berlayar mencari harta karun legendaris.', 1000],
            ['Anime', 'Your Lie in April', ['Drama', 'Romance'], 8.6, 2014, 'Tamat', 'Seorang pianis muda menemukan kembali musik dan warna hidupnya setelah bertemu pemain biola.', 22],
            ['Anime', "Frieren: Beyond Journey's End", ['Adventure', 'Drama', 'Fantasy'], 9.3, 2023, 'Tamat', 'Penyihir elf Frieren menempuh perjalanan baru untuk memahami manusia dan kenangan.', 28],
            ['Anime', 'Mob Psycho 100', ['Action', 'Comedy'], 8.5, 2016, 'Tamat', 'Shigeo Kageyama berusaha hidup biasa sambil mengendalikan kekuatan psikisnya.', 12],
            ['Drama', 'Reply 1988', ['Drama', 'Comedy'], 9.2, 2015, 'Tamat', 'Kisah lima keluarga bertetangga di Seoul pada akhir 1980-an.', 20],
            ['Manga', 'Vagabond', ['Action', 'Drama'], 9.0, 1998, 'Hiatus', 'Perjalanan Miyamoto Musashi menjadi pendekar pedang terkuat.', 327],
            ['Manga', 'Yotsuba&!', ['Comedy'], 8.6, 2003, 'Tayang', 'Keseharian gadis kecil Yotsuba yang penuh rasa ingin tahu.', 112],
            ['Light Novel', 'Mushoku Tensei', ['Adventure', 'Fantasy'], 8.5, 2012, 'Tamat', 'Seorang pria dewasa terlahir kembali di dunia sihir dan menjalani hidup baru.', 28],
        ];

        foreach ($media as [$type, $title, $genres, $rating, $year, $status, $summary, $length]) {
            Media::create(compact('type', 'title', 'genres', 'rating', 'year', 'status', 'summary', 'length'));
        }
    }
}

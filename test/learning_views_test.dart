import 'package:dio/dio.dart';
import 'package:material_ui/material_ui.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_secure_storage/flutter_secure_storage.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:go_router/go_router.dart';
import 'package:ing_hikaye_flutter/src/core/api_client.dart';
import 'package:ing_hikaye_flutter/src/screens/account_screens.dart';
import 'package:ing_hikaye_flutter/src/screens/learning_screens.dart';

Widget testView(
  Widget screen,
  Map<String, dynamic> responses, {
  List<RequestOptions>? requests,
}) {
  final client = ApiClient(const FlutterSecureStorage());
  client.dio.interceptors.clear();
  client.dio.interceptors.add(
    InterceptorsWrapper(
      onRequest: (options, handler) {
        requests?.add(options);
        final path = options.path;
        if (!responses.containsKey(path)) {
          handler.reject(
            DioException(
              requestOptions: options,
              type: DioExceptionType.connectionError,
            ),
          );
          return;
        }
        handler.resolve(
          Response<dynamic>(
            requestOptions: options,
            statusCode: 200,
            data: responses[path],
          ),
        );
      },
    ),
  );
  return ProviderScope(
    overrides: [apiClientProvider.overrideWithValue(client)],
    child: MaterialApp(home: screen),
  );
}

void main() {
  for (final (score, percent, xp) in [
    (0, 0, 0),
    (1, 20, 4),
    (3, 60, 12),
    (5, 100, 20),
  ]) {
    testWidgets('quiz result displays $score correct answers', (tester) async {
      await tester.pumpWidget(
        testView(
          QuizResultScreen(
            storyId: '12',
            result: {
              'score': score,
              'total': 5,
              'percent': percent,
              'xpEarned': xp,
            },
          ),
          {},
        ),
      );
      await tester.pumpAndSettle();
      expect(find.text('$score / 5'), findsOneWidget);
      expect(find.text('%$percent doğru  ·  +$xp XP'), findsOneWidget);
    });
  }

  final retryCases = <(String, Widget, Map<String, dynamic>, String)>[
    (
      'explore',
      const ExploreScreen(),
      {'stories/explore': []},
      'Henüz paylaşılan hikâye yok',
    ),
    (
      'leaderboard',
      const LeaderboardScreen(),
      {'leaderboard': []},
      'Sıralama hazır değil',
    ),
    ('search', const LibrarySearchScreen(), {'stories': []}, 'Kitaplıkta ara'),
    (
      'profile',
      const ProfileScreen(),
      {
        'auth/me': {'username': 'deniz'},
      },
      'deniz',
    ),
    (
      'edit profile',
      const EditProfileScreen(),
      {
        'auth/me': {'username': 'deniz'},
      },
      'Değişiklikleri kaydet',
    ),
    (
      'story detail',
      const StoryDetailScreen(storyId: '12'),
      {
        'stories/12': {'id': 12, 'topic': 'Lost cat'},
      },
      'Hikâyeyi oku',
    ),
    (
      'settings',
      const SettingsScreen(),
      {
        'user/settings': {
          'preferred_level': 'A2',
          'native_language': 'Turkish',
          'theme': 'system',
          'notifications_enabled': 1,
        },
      },
      'Ayarları kaydet',
    ),
    (
      'notifications',
      const NotificationsScreen(),
      {'user/notifications': []},
      'Yeni bildirimin yok',
    ),
    (
      'report',
      const ActivityReportScreen(),
      {
        'user/report': {'storiesThisWeek': 1},
        'user/quiz-attempts': [],
      },
      'Bu hafta oluşturulan hikâye',
    ),
  ];
  for (final (name, screen, successfulResponses, expected) in retryCases) {
    testWidgets('$name recovers after a connection failure', (tester) async {
      final responses = <String, dynamic>{};
      await tester.pumpWidget(testView(screen, responses));
      await tester.pumpAndSettle();
      expect(find.text('Tekrar dene'), findsOneWidget);
      responses.addAll(successfulResponses);
      await tester.tap(find.text('Tekrar dene'));
      await tester.pumpAndSettle();
      expect(find.text('Tekrar dene'), findsNothing);
      expect(find.text(expected), findsWidgets);
    });
  }

  testWidgets('story generator rejects an empty topic', (tester) async {
    await tester.pumpWidget(testView(const StoryGeneratorScreen(), {}));
    await tester.tap(find.text('Hikâye oluştur'));
    await tester.pump();
    expect(find.text('Bir konu gir.'), findsOneWidget);
    expect(find.text('A1'), findsOneWidget);
  });

  testWidgets('story generator rejects identical languages in Turkish', (
    tester,
  ) async {
    final requests = <RequestOptions>[];
    await tester.pumpWidget(
      testView(const StoryGeneratorScreen(), {}, requests: requests),
    );
    await tester.enterText(find.byType(TextField), 'A lost cat');
    await tester.tap(find.byType(DropdownButtonFormField<String>).at(2));
    await tester.pumpAndSettle();
    await tester.tap(find.text('English').last);
    await tester.pumpAndSettle();

    await tester.tap(find.text('Hikâye oluştur'));
    await tester.pump();

    expect(find.text('Hikâye ve çeviri dili farklı olmalı.'), findsOneWidget);
    expect(requests, isEmpty);
  });

  testWidgets('sharing updates the detail after a successful response', (
    tester,
  ) async {
    final requests = <RequestOptions>[];
    await tester.pumpWidget(
      testView(
        StoryDetailScreen(
          storyId: '12',
          story: {'id': 12, 'topic': 'Lost cat', 'is_shared': 0},
        ),
        {
          'stories/12/share': {'isShared': true},
        },
        requests: requests,
      ),
    );
    await tester.tap(find.text('Toplulukla paylaş'));
    await tester.pumpAndSettle();
    expect(find.text('Paylaşımı durdur'), findsOneWidget);
    expect(requests.single.method, 'PATCH');
    expect(requests.single.data, {'isShared': true});
  });

  testWidgets('delete cancellation does not send a request', (tester) async {
    final requests = <RequestOptions>[];
    await tester.pumpWidget(
      testView(
        StoryDetailScreen(
          storyId: '12',
          story: const {'id': 12, 'topic': 'Lost cat', 'is_shared': 0},
        ),
        {},
        requests: requests,
      ),
    );
    await tester.tap(find.text('Hikâyeyi sil'));
    await tester.pumpAndSettle();
    expect(find.text('Hikâye silinsin mi?'), findsOneWidget);
    await tester.tap(find.text('Vazgeç'));
    await tester.pumpAndSettle();
    expect(requests, isEmpty);
    expect(find.text('Lost cat'), findsOneWidget);
  });

  testWidgets('marking a notification read updates the row', (tester) async {
    final requests = <RequestOptions>[];
    await tester.pumpWidget(
      testView(const NotificationsScreen(), {
        'user/notifications': [
          {
            'id': 5,
            'type': 'quiz_completed',
            'payload_json': '{}',
            'read_at': null,
          },
        ],
        'user/notifications/5/read': {'id': 5, 'read': true},
      }, requests: requests),
    );
    await tester.pumpAndSettle();
    await tester.tap(find.text('Okundu'));
    await tester.pumpAndSettle();
    expect(find.text('Anlama testi tamamlandı.'), findsOneWidget);
    expect(find.text('Okundu'), findsNothing);
    expect(requests.last.method, 'PATCH');
  });

  testWidgets('library shows an empty state', (tester) async {
    await tester.pumpWidget(testView(const LibraryScreen(), {'stories': []}));
    await tester.pumpAndSettle();
    expect(find.text('Kitaplığın boş'), findsOneWidget);
    expect(find.text('Hikâye oluştur'), findsOneWidget);
  });

  testWidgets('library search filters by topic and level', (tester) async {
    await tester.pumpWidget(
      testView(const LibrarySearchScreen(), {
        'stories': [
          {'id': 1, 'topic': 'Lost cat', 'level': 'A2'},
          {'id': 2, 'topic': 'Cat adventure', 'level': 'B1'},
          {'id': 3, 'topic': 'A boat', 'level': 'A2'},
        ],
      }),
    );
    await tester.pumpAndSettle();
    await tester.enterText(find.byType(TextField), 'cat');
    await tester.pump();
    expect(find.text('Lost cat'), findsOneWidget);
    expect(find.text('Cat adventure'), findsOneWidget);
    expect(find.text('A boat'), findsNothing);
    await tester.tap(find.byType(DropdownButtonFormField<String>));
    await tester.pumpAndSettle();
    await tester.tap(find.text('A2').last);
    await tester.pumpAndSettle();
    expect(find.text('Lost cat'), findsOneWidget);
    expect(find.text('Cat adventure'), findsNothing);
  });

  testWidgets('explore shows empty and connection error states', (
    tester,
  ) async {
    await tester.pumpWidget(
      testView(const ExploreScreen(), {'stories/explore': []}),
    );
    await tester.pumpAndSettle();
    expect(find.text('Henüz paylaşılan hikâye yok'), findsOneWidget);
    await tester.pumpWidget(
      testView(const ExploreScreen(key: ValueKey('error')), {}),
    );
    await tester.pumpAndSettle();
    expect(find.text('Tekrar dene'), findsOneWidget);
    expect(
      find.text('Sunucuya ulaşılamadı. Backend bağlantısını kontrol edin.'),
      findsOneWidget,
    );
  });

  testWidgets('reader and quiz recover after a failed load', (tester) async {
    final responses = <String, dynamic>{};
    await tester.pumpWidget(
      testView(const StoryReaderScreen(storyId: '12'), responses),
    );
    await tester.pumpAndSettle();
    expect(find.text('Tekrar dene'), findsOneWidget);
    responses['stories/12'] = {
      'id': 12,
      'topic': 'Lost cat',
      'source_text': 'The cat ran.',
    };
    await tester.tap(find.text('Tekrar dene'));
    await tester.pumpAndSettle();
    expect(find.text('The cat ran.'), findsOneWidget);

    await tester.pumpWidget(
      KeyedSubtree(
        key: UniqueKey(),
        child: testView(const StoryQuizScreen(storyId: '12'), responses),
      ),
    );
    await tester.pumpAndSettle();
    expect(find.text('Tekrar dene'), findsOneWidget);
    responses['stories/12/questions'] = [
      {
        'id': 31,
        'question': 'Kedi ne yaptı?',
        'options': [
          {'id': 41, 'label': 'Koştu'},
        ],
      },
    ];
    await tester.tap(find.text('Tekrar dene'));
    await tester.pumpAndSettle();
    expect(find.text('Kedi ne yaptı?'), findsOneWidget);
    expect(find.text('Koştu'), findsOneWidget);
  });

  testWidgets('quiz requires an answer before submission', (tester) async {
    final requests = <RequestOptions>[];
    await tester.pumpWidget(
      testView(const StoryQuizScreen(storyId: '12'), {
        'stories/12/questions': [
          {
            'id': 31,
            'question': 'Kedi neredeydi?',
            'options': [
              {'id': 41, 'label': 'Parkta'},
              {'id': 42, 'label': 'Evde'},
            ],
          },
        ],
      }, requests: requests),
    );
    await tester.pumpAndSettle();
    await tester.tap(find.text('Testi tamamla'));
    await tester.pump();
    expect(find.text('Devam etmeden önce her soruyu yanıtla.'), findsOneWidget);
    expect(requests.where((r) => r.method == 'POST'), isEmpty);
    expect(find.text('Parkta'), findsOneWidget);
  });

  testWidgets('report uses created-story count and recent results', (
    tester,
  ) async {
    await tester.pumpWidget(
      testView(const ActivityReportScreen(), {
        'user/report': {
          'storiesThisWeek': 2,
          'quizzesThisWeek': 1,
          'xp': 120,
          'streak': 2,
        },
        'user/quiz-attempts': [
          {
            'topic': 'Lost cat',
            'score': 2,
            'total_questions': 3,
            'completed_at': '2026-12-09',
          },
        ],
      }),
    );
    await tester.pumpAndSettle();
    expect(find.text('Bu hafta oluşturulan hikâye'), findsOneWidget);
    expect(find.text('2/3'), findsOneWidget);
    expect(find.text('Lost cat'), findsOneWidget);
    expect(find.text('120'), findsOneWidget);
  });

  testWidgets('notifications show empty state and type fallback', (
    tester,
  ) async {
    await tester.pumpWidget(
      testView(const NotificationsScreen(), {'user/notifications': []}),
    );
    await tester.pumpAndSettle();
    expect(find.text('Yeni bildirimin yok'), findsOneWidget);
    await tester.pumpWidget(
      testView(const NotificationsScreen(key: ValueKey('data')), {
        'user/notifications': [
          {
            'id': 1,
            'type': 'story_generated',
            'payload_json': 'invalid',
            'read_at': null,
          },
        ],
      }),
    );
    await tester.pumpAndSettle();
    expect(find.text('Yeni hikâyen hazır.'), findsOneWidget);
    expect(find.text('Okundu'), findsOneWidget);
  });

  testWidgets('reader shows source, translation and learning information', (
    tester,
  ) async {
    await tester.pumpWidget(
      testView(
        const StoryReaderScreen(
          storyId: '12',
          story: {
            'id': 12,
            'topic': 'Lost cat',
            'level': 'A2',
            'source_language': 'English',
            'target_language': 'Turkish',
            'source_text': 'The cat ran home.',
            'translated_text': 'Kedi eve koştu.',
            'structured_content': {
              'info': {
                'summary': 'Kedi eve döndü.',
                'keyPoints': ['Ev sözcüğünü öğren.'],
              },
            },
          },
        ),
        {},
      ),
    );
    await tester.pumpAndSettle();
    expect(find.text('The cat ran home.'), findsOneWidget);
    expect(find.text('Kedi eve koştu.'), findsOneWidget);
    expect(find.text('Hikâye hakkında'), findsOneWidget);
    expect(find.text('Kedi eve döndü.'), findsOneWidget);
    expect(find.text('• Ev sözcüğünü öğren.'), findsOneWidget);
  });

  testWidgets('reader loads both languages from the story endpoint', (
    tester,
  ) async {
    final requests = <RequestOptions>[];
    await tester.pumpWidget(
      testView(const StoryReaderScreen(storyId: '12'), {
        'stories/12': {
          'id': 12,
          'topic': 'Lost cat',
          'source_text': 'The cat ran.',
          'translated_text': 'Kedi koştu.',
        },
      }, requests: requests),
    );
    await tester.pumpAndSettle();
    expect(find.text('The cat ran.'), findsOneWidget);
    expect(find.text('Kedi koştu.'), findsOneWidget);
    expect(find.text('Hikâye hakkında'), findsNothing);
    expect(requests.first.path, 'stories/12');
  });

  testWidgets('settings normalize the stored Turkish language label', (
    tester,
  ) async {
    await tester.pumpWidget(
      testView(const SettingsScreen(), {
        'user/settings': {
          'preferred_level': 'A2',
          'native_language': 'Türkçe',
          'theme': 'system',
          'notifications_enabled': 1,
        },
      }),
    );
    await tester.pumpAndSettle();
    expect(tester.takeException(), isNull);
    final languageField = tester.widget<DropdownButtonFormField<String>>(
      find.byType(DropdownButtonFormField<String>).at(1),
    );
    expect(languageField.initialValue, 'Turkish');
  });

  testWidgets('settings save the selected notification preference', (
    tester,
  ) async {
    final requests = <RequestOptions>[];
    await tester.pumpWidget(
      testView(const SettingsScreen(), {
        'user/settings': {
          'preferred_level': 'B1',
          'native_language': 'Turkish',
          'theme': 'dark',
          'notifications_enabled': 1,
        },
      }, requests: requests),
    );
    await tester.pumpAndSettle();
    expect(find.text('B1'), findsOneWidget);
    await tester.tap(find.text('Bildirimlere izin ver'));
    await tester.ensureVisible(find.text('Ayarları kaydet'));
    await tester.tap(find.text('Ayarları kaydet'));
    await tester.pumpAndSettle();
    final patch = requests.singleWhere((r) => r.method == 'PATCH');
    expect(patch.data, {
      'preferredLevel': 'B1',
      'nativeLanguage': 'Turkish',
      'theme': 'dark',
      'notificationsEnabled': false,
    });
    expect(find.text('Ayarlar kaydedildi.'), findsOneWidget);
  });

  testWidgets('leaderboard shows names and scores', (tester) async {
    await tester.pumpWidget(
      testView(const LeaderboardScreen(), {
        'leaderboard': [
          {'username': 'deniz', 'rank': 1, 'xp': 120},
        ],
      }),
    );
    await tester.pumpAndSettle();
    expect(find.text('deniz'), findsOneWidget);
    expect(find.text('120 XP'), findsOneWidget);
  });

  testWidgets('leaderboard displays its empty state', (tester) async {
    await tester.pumpWidget(
      testView(const LeaderboardScreen(), {'leaderboard': []}),
    );
    await tester.pumpAndSettle();
    expect(find.text('Sıralama hazır değil'), findsOneWidget);
  });

  testWidgets('community detail displays comments', (tester) async {
    await tester.pumpWidget(
      testView(
        const CommunityStoryScreen(
          storyId: '12',
          story: {
            'id': 12,
            'topic': 'Lost cat',
            'source_text': 'The cat ran.',
            'translated_text': 'Kedi koştu.',
          },
        ),
        {
          'stories/12/comments': [
            {'id': 3, 'username': 'deniz', 'body': 'Güzel hikâye.'},
          ],
        },
      ),
    );
    await tester.pumpAndSettle();
    expect(find.text('The cat ran.'), findsOneWidget);
    expect(find.text('Kedi koştu.'), findsOneWidget);
    expect(find.text('deniz'), findsOneWidget);
    expect(find.text('Güzel hikâye.'), findsOneWidget);
  });

  testWidgets('community detail retries loading comments after a failure', (
    tester,
  ) async {
    final responses = <String, dynamic>{};
    final requests = <RequestOptions>[];
    await tester.pumpWidget(
      testView(
        const CommunityStoryScreen(
          storyId: '12',
          story: {'id': 12, 'topic': 'Lost cat', 'source_text': 'The cat ran.'},
        ),
        responses,
        requests: requests,
      ),
    );
    await tester.pumpAndSettle();
    expect(find.text('Tekrar dene'), findsOneWidget);
    responses['stories/12/comments'] = [];
    await tester.tap(find.text('Tekrar dene'));
    await tester.pumpAndSettle();
    expect(find.text('The cat ran.'), findsOneWidget);
    expect(find.text('Henüz yorum yok.'), findsOneWidget);
    expect(requests.map((request) => request.path), [
      'stories/12/comments',
      'stories/12/comments',
    ]);
  });

  testWidgets('quiz result displays server score and XP', (tester) async {
    await tester.pumpWidget(
      testView(
        const QuizResultScreen(
          storyId: '12',
          result: {'score': 4, 'total': 5, 'percent': 80, 'xpEarned': 16},
        ),
        {},
      ),
    );
    await tester.pumpAndSettle();
    expect(find.text('4 / 5'), findsOneWidget);
    expect(find.textContaining('%80 doğru'), findsOneWidget);
    expect(find.textContaining('+16 XP'), findsOneWidget);
    expect(find.text('Tekrar dene'), findsOneWidget);
  });

  testWidgets('dashboard offers community navigation for an anonymous view', (
    tester,
  ) async {
    await tester.pumpWidget(testView(const DashboardScreen(), {}));
    await tester.pumpAndSettle();
    expect(find.text('Öğrenme ilerlemen'), findsOneWidget);
    expect(find.text('Topluluğu keşfet'), findsOneWidget);
    expect(find.text('Lider tablosu'), findsOneWidget);
  });

  testWidgets('profile displays the loaded learning summary', (tester) async {
    final requests = <RequestOptions>[];
    await tester.pumpWidget(
      testView(const ProfileScreen(), {
        'auth/me': {
          'username': 'deniz',
          'email': 'deniz@example.com',
          'xp': 120,
          'preferred_level': 'B1',
          'streak': 3,
          'roles': ['learner'],
        },
      }, requests: requests),
    );
    await tester.pumpAndSettle();
    expect(find.text('deniz'), findsOneWidget);
    expect(find.text('deniz@example.com'), findsOneWidget);
    expect(find.text('120'), findsOneWidget);
    expect(find.text('3 gün'), findsOneWidget);
    expect(requests.single.path, 'auth/me');
  });

  testWidgets('profile refreshes after a successful username edit', (
    tester,
  ) async {
    final requests = <RequestOptions>[];
    final responses = <String, dynamic>{
      'auth/me': {
        'username': 'deniz',
        'roles': ['learner'],
      },
      'user/profile': {'message': 'Profile updated'},
    };
    final client = ApiClient(const FlutterSecureStorage());
    client.dio.interceptors.clear();
    client.dio.interceptors.add(
      InterceptorsWrapper(
        onRequest: (options, handler) {
          requests.add(options);
          if (!responses.containsKey(options.path)) {
            handler.reject(
              DioException(
                requestOptions: options,
                type: DioExceptionType.connectionError,
              ),
            );
            return;
          }
          if (options.method == 'PATCH' && options.path == 'user/profile') {
            responses['auth/me'] = {
              'username': 'deniz2',
              'roles': ['learner'],
            };
          }
          handler.resolve(
            Response<dynamic>(
              requestOptions: options,
              statusCode: 200,
              data: responses[options.path],
            ),
          );
        },
      ),
    );
    final router = GoRouter(
      routes: [
        GoRoute(path: '/', builder: (_, _) => const ProfileScreen()),
        GoRoute(
          path: '/profile/edit',
          builder: (_, _) => const EditProfileScreen(),
        ),
      ],
    );
    addTearDown(router.dispose);

    await tester.pumpWidget(
      ProviderScope(
        overrides: [apiClientProvider.overrideWithValue(client)],
        child: MaterialApp.router(routerConfig: router),
      ),
    );
    await tester.pumpAndSettle();
    expect(find.text('deniz'), findsOneWidget);

    await tester.tap(find.text('Profili düzenle'));
    await tester.pumpAndSettle();
    await tester.enterText(find.byType(TextField), 'deniz2');
    await tester.tap(find.text('Değişiklikleri kaydet'));
    await tester.pumpAndSettle();

    expect(find.text('deniz2'), findsOneWidget);
    expect(
      requests.where((request) => request.path == 'auth/me').length,
      3,
    );
  });

  testWidgets('profile edit rejects a short name without saving', (
    tester,
  ) async {
    final requests = <RequestOptions>[];
    await tester.pumpWidget(
      testView(const EditProfileScreen(), {
        'auth/me': {'username': 'deniz'},
      }, requests: requests),
    );
    await tester.pumpAndSettle();
    await tester.enterText(find.byType(TextField), 'ab');
    await tester.ensureVisible(find.text('Değişiklikleri kaydet'));
    await tester.tap(find.text('Değişiklikleri kaydet'));
    await tester.pumpAndSettle();
    expect(find.text('Kullanıcı adı 3–32 karakter olmalı.'), findsOneWidget);
    expect(requests.where((r) => r.method == 'PATCH'), isEmpty);
  });

  testWidgets('settings retain the draft after a failed save', (tester) async {
    final responses = <String, dynamic>{
      'user/settings': {
        'preferred_level': 'A2',
        'native_language': 'Turkish',
        'theme': 'system',
        'notifications_enabled': 1,
      },
    };
    final requests = <RequestOptions>[];
    await tester.pumpWidget(
      testView(const SettingsScreen(), responses, requests: requests),
    );
    await tester.pumpAndSettle();
    await tester.tap(find.text('Bildirimlere izin ver'));
    // Make the next request fail while preserving the already loaded form.
    responses.remove('user/settings');
    await tester.ensureVisible(find.text('Ayarları kaydet'));
    await tester.tap(find.text('Ayarları kaydet'));
    await tester.pumpAndSettle();
    expect(requests.last.method, 'PATCH');
    expect(requests.last.data['notificationsEnabled'], false);
    expect(
      tester.widget<SwitchListTile>(find.byType(SwitchListTile)).value,
      false,
    );
    expect(find.textContaining('Sunucuya ulaşılamadı'), findsOneWidget);
  });
}

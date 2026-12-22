<?php

declare(strict_types=1);

namespace OCA\WorkTime\Tests\Unit\Service;

use OCA\WorkTime\Service\CsvCell;
use PHPUnit\Framework\TestCase;

class CsvCellTest extends TestCase {

    /** @return array<string, array{string, string}> */
    public static function cells(): array {
        return [
            'text' => ['Wartung', '"Wartung"'],
            'empty' => ['', '""'],
            'quotes' => ['a "b"', '"a ""b"""'],
            'equals' => ['=1+1', '"\'=1+1"'],
            'plus' => ['+1+1', '"\'+1+1"'],
            'minus' => ['-1+1', '"\'-1+1"'],
            'at' => ['@SUM(A1)', '"\'@SUM(A1)"'],
            'tab before formula' => ["\t=1+1", "\"'\t=1+1\""],
            'carriage return before formula' => ["\r=1+1", "\"'\r=1+1\""],
            'line feed before formula' => ["\n=1+1", "\"'\n=1+1\""],
            'spaces before formula' => ['  =1+1', '"\'  =1+1"'],
            'tab before text' => ["\tText", "\"'\tText\""],
            'full-width equals' => ['＝1+1', '"\'＝1+1"'],
            'invalid UTF-8 after the sign' => ["=1\xFF", "\"'=1\xFF\""],
            'negative number' => ['-12,50', '"-12,50"'],
            'positive number' => ['+3.5', '"+3.5"'],
            'sign inside the text' => ['A = B', '"A = B"'],
            'umlaut first' => ['Übergabe', '"Übergabe"'],
        ];
    }

    /** @dataProvider cells */
    public function testQuote(string $value, string $expected): void {
        $this->assertSame($expected, CsvCell::quote($value));
    }
}
